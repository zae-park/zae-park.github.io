---
title: "zae-engine: Abstracting the Trainer for Training Experiments"
lang: en
translation_key: zae-engine-trainer
date: 2026-12-21 12:05:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 5
mathjax: true
summary: "Comparing classification and reconstruction experiments to explain where train_step and test_step draw the line of abstraction."
---

So far, we have composed original ECG records into windows of fixed length, assembled CNN blocks and converted an image reconstruction model for the time axis. Now we have to train the model. When 12 windows of length 512 are passed as [12,1,512], for example, a classifier computes class scores for each window, and a reconstructor computes an output to compare with the original signal. Each model is ready, so what differs next? If not only the model's output but also the objective function is different, do we have to write new training code as well?

In classification research, we compute the loss by comparing the model's output with the class. In reconstruction research, both the input and the output may be signals, and two signals with different noise can be passed to the same model to learn the relation between the outputs. That does not change the process of resetting the gradients, backpropagating from the computed loss and updating the parameters.

The Trainer in zae-engine puts what both studies can use in common in a base class and has the researcher implement abstract methods. But more important than the fact that the training loop is made common is which methods are abstracted. Let's look at which parts have to be written per study in order to share device transfer, evaluation and various update policies while still allowing free experimentation.

## The computation to separate from the training loop

When implementing a complex objective function, writing the whole training process inside one function can actually be convenient. Everything can be read at once, from taking out the inputs needed for training to obtaining the final loss, and the model can be called several times if necessary.

Suppose, for example, that we write an ECG beat classification experiment and a denoising experiment separately. In the reconstruction experiment, we make a and b by adding different noise to one clean signal, and want to train so that u, restored from a, is similar to the clean signal and also similar to v, restored from b. In this example, the consistency loss between the two predictions has a weight of 0.25. Data conditions such as which noise was added are omitted, and we assume that the batch is already prepared.

Let's first write just the training directly. Each function is given its model and an optimizer that manages the model's parameters. CollateBase in the first article returned a dictionary with `x`, `y` and auxiliary fields, but to make the difference between the two experiments easy to read, we assume here that only the needed values are picked and passed as a tuple. The inputs are already on the same device as the model.

```python
import torch.nn.functional as F

def classify(model, opt, loader, record):
    model.train()
    for x, label in loader:
        opt.zero_grad()
        scores = model(x)
        loss = F.cross_entropy(scores, label)
        loss.backward()
        opt.step()
        record(loss.item())

def restore(model, opt, loader, record):
    model.train()
    for a, b, clean in loader:
        opt.zero_grad()
        u, v = model(a), model(b)
        fit = F.mse_loss(u, clean)
        agree = F.mse_loss(u, v)
        loss = fit + 0.25 * agree
        loss.backward()
        opt.step()
        record(loss.item())
```

Adding code that limits the size of the gradients to both functions reveals the cost of duplication. In both places, it has to be inserted right after backpropagation and just before the update. To remove the second prediction in reconstruction, on the other hand, the line that unpacks the batch, the model calls and the loss computation all change together. Is there any value between these three lines that the common loop has to know?

If the loop calls `loss_fn(model(x), target)`, that is enough to obtain the cross entropy (CE) for classification. In reconstruction, neither the second input nor the model is in this argument list. If the loss function refers to the model and takes additional inputs, a second prediction is possible too. But then the first call has to be looked for in the loop and the second in the loss function. We would also have to decide which side picks the inputs when the second call is skipped in evaluation.

Having `forward(batch)` and `compute_loss(outputs, batch)` separately is good for fixing the predictions and replacing only the loss. In exchange, the two methods have to interpret by the same rule the single score of classification, the `(u, v)` of training and the `u` of validation. Here, the only place where the two predictions are used together is the one line that computes the consistency error. If that line too is put in one method, the common value handed outside narrows to a single loss to differentiate.

## A contract for computation per batch

The common value needed to implement the two objective functions above is the final loss. But if the abstract method returns only the loss, how do we get the values of the individual losses we want to record in reconstruction research? Even if the reconstruction error fell while the consistency error grew, the difference may not show in the weighted final loss.

So in the Trainer, `train_step` takes the whole batch, composes the forward passes and objective function the study needs and returns the results as a dictionary. The required value here is `loss`, the tensor actually backpropagated; other values can be returned along with it for the experiment to record. The terms are not merged with equal weight: the researcher defines the combination, and the common loop is given one value that can already be differentiated.

Extending the scope of the abstract method further, to include the optimizer update, is not better, though. If the researcher has to write `zero_grad`, `backward` and `step` every time, the duplication seen in the two loops above remains. Changing update policies such as gradient clipping or mixed precision would also require modifying each study's step. The common loop, then, does not need to know how the loss is composed, but it has to know when to update using that loss.

A similar question arises on the evaluation side. During training we compare two noisy signals, but if only one noisy signal exists in actual use, there is no reason to apply the whole training computation to evaluation. The input itself may differ, or a constraint term used only in training may have to be removed. So evaluation is not fixed as training minus backpropagation; a second abstract method, `test_step`, is provided.

These two methods handle the study-specific computation for one batch. Where, then, is the side that runs epochs and repeats evaluation? `run` manages several epochs and the switch between training and evaluation, `run_epoch` traverses the DataLoader, and `run_batch` chooses the step that matches the current mode. Figure 1 shows this call structure. Whether the same objective function is used and who manages the training state are, in effect, separate questions.

![The execution hierarchy with optional validation, and test_step run inside no_grad](/diagrams/zae-engine/trainer-hierarchy-en.svg)

**[Figure 1]** — Training and evaluation record results for every batch. If there is validation for each training epoch, the comparison is made once after validation finishes.

The two abstract methods of `Trainer` are given the whole batch. In classification, evaluation receives the same two values, so it can delegate. In reconstruction, we assumed that only one noisy signal exists at the time of actual use. If a validation batch is passed to `train_step` as it is, it fails before even filling the three variables.

```python
import torch
from torch import nn
import torch.nn.functional as F
from zae_engine.trainer._trainer import Trainer

class Classify(Trainer):
    def train_step(self, batch):
        x, label = batch
        return {"loss": F.cross_entropy(self.model(x), label)}

    def test_step(self, batch):
        return self.train_step(batch)

class Restore(Trainer):
    def train_step(self, batch):
        a, b, clean = batch
        u, v = self.model(a), self.model(b)
        fit = F.mse_loss(u, clean)
        agree = F.mse_loss(u, v)
        return {"loss": fit + 0.25 * agree, "fit": fit, "agree": agree}

    def test_step(self, batch):
        a, clean = batch
        return {"loss": F.mse_loss(self.model(a), clean)}
```

![Model calls and handling of the returned dictionary in classification and reconstruction experiments](/diagrams/zae-engine/trainer-en.svg)

**[Figure 2]** — Classification calls the model once and reconstruction twice. In the chosen experiment, loss from the returned dictionary is backpropagated and the whole dictionary is recorded.

In the two branches of Figure 2, the part the researcher implements freely decides even the number of model calls, but results of the same form are passed to the common computation that follows. The classification step returns only loss; the reconstruction step returns loss, fit and agree. The common loop does not need to know the meaning or weight of the latter two. If the batch is a dictionary, as in the preprocessing example, the step can take out `batch["x"]` and `batch["y"]` and, if necessary, rearrange the record and window axes to fit the model input. How x of shape [2,6,512] is changed to [12,1,512], for example, can be placed in the step or in the data preparation stage, along with label handling that may differ between segmentation and reconstruction research. For a VAE, the step can receive the reconstruction, mean and log variance from the model call, add a KL term to the reconstruction error and return it in the same `loss` field. Even if the model's inputs and outputs or the composition of the batch change, the place that interprets their meaning is the study's step, and the Trainer uses the returned loss.

The actual `run_batch` first moves the tuple elements or dictionary values of the batch to the device the model uses. In training mode, it switches the model to `train()`, resets the gradients and calls the implemented `train_step`. It looks up `loss` in the returned dictionary and calls `backward()`. Depending on the settings, it limits the size of the gradients, and then updates the optimizer once. If only `fit` and `agree` are returned, there is no key to backpropagate. If `loss.item()` is returned, only a Python number remains and the computation graph is cut, so backpropagation is impossible.

If individual losses are returned as tensors, the common `logging` records the values after detaching them from the computation graph and moving them to the CPU. In this way, the value used to update the model and the values kept for observation are clearly distinguished. When an objective function that includes two predictions is returned, then, along which paths does backpropagation actually happen? That complex objective functions can be written in the training step means that one loss tensor can include the computation graphs of the several model calls used in it.

In evaluation, `model.eval()` is applied and the implemented `test_step` is run inside `torch.no_grad()`. The results of evaluation are recorded too, but no optimizer update is performed. We therefore must not always regard the number of steps taken and the number of parameter updates as the same value. With a very small model, we can now trace this difference.

Let's check with a single weight whether both predictions contribute to the gradient. In the example below, the reconstructor multiplies every position by the same number.

```python
def make(cls, model, **options):
    opt = torch.optim.SGD(model.parameters(), lr=0.1)
    sched = torch.optim.lr_scheduler.StepLR(opt, 1)
    return cls(model, torch.device("cpu"), "train", opt, sched,
               log_bar=False, **options)

head = nn.Linear(10, 2, bias=False)
nn.init.zeros_(head.weight)
c = make(Classify, head)
c.run_batch((torch.ones(32, 10), torch.zeros(32, dtype=torch.long)))
print(round(c.log_train["loss"][0].item(), 6))

scale = nn.Conv1d(1, 1, 1, bias=False)
nn.init.ones_(scale.weight)
r = make(Restore, scale)
a = torch.ones(32, 1, 256)
clean = torch.zeros_like(a)
r.run_batch((a, -a, clean))
print([r.log_train[k][0].item() for k in ("fit", "agree", "loss")])
r.toggle("test")
r.run_batch((a, clean))
print(round(scale.weight.item(), 2), round(r.log_test["loss"][0].item(), 2))
```

The classifier turns [32, 10] into [32, 2]. All the scores are 0, so the probability of the correct answer is 1/2 and the first output is `0.693147`. The reconstructor predicts 1 and −1 at every position of [32, 1, 256]. The mean squared error against the original 0 is 1, and the error between the two predictions is 4. The record is `[1.0, 4.0, 2.0]`.

With the weight written $w$, the two paths return to the same parameter.

$$
L(w) = w^2 + 0.25(w - (-w))^2 = 2w^2
$$

At $w=1$ the gradient is 4. After one update with learning rate 0.1, validation prints `0.6 0.36`. If only `v` had been `detach()`ed, the same loss of 2 would be recorded, but the gradient of one path would be missing from the consistency term, so the total gradient would be 3 and the new weight 0.7. **Leaving the same loss in the log is not the same as having run the same experiment.**

| Second prediction | Loss | Gradient | Weight after update |
|---|---:|---:|---:|
| Graph kept | 2 | 4 | 0.6 |
| `v.detach()` | 2 | 3 | 0.7 |

This example is not evidence that training converged successfully; it is an experiment showing that research code that calls forward twice passes gradients to the same parameter. There is no need to register the two model computations with the Trainer one by one, nor to tell the base class how fit and agree are combined. Which tensors are connected to the computation graph when making the loss is the researcher's only responsibility.

Some research falls outside this contract, though. When a generator and a discriminator are trained alternately, for example, a flow that composes one loss and runs one optimizer is not enough. To apply gradient accumulation, collecting the gradients of four batches and updating once, clearing the gradients at the start of every batch as the default implementation does is not appropriate either. In such research, forcing update code into `train_step` could run the default update as well, so `run_batch` and the update boundary have to be overridden separately.

In other words, a small number of abstract methods does not mean that every study can be handled with changes of the same size. Experiments that compose one ordinary objective function and update once can concentrate on study-specific computation, and when the update itself is the subject of research, there remains a boundary at which the level above can be changed.

## When to choose the model to save

In the example above, the training loss of the reconstruction model was 2, and the evaluation loss after one update was 0.36. From the two figures, the model's loss seems to have fallen greatly, but the training loss includes the consistency term, while the evaluation loss contains only the error against the clean signal. Being called loss does not mean that two values can always be interpreted as the same quantity with the same meaning.

The model's behavior also changes in evaluation. Dropout does not randomly remove features in evaluation, and batch normalization may use different statistics from training. `model.eval()`, which controls this, and `no_grad()`, which prevents gradient computation, are different functions. For research that deliberately uses dropout in evaluation too, that execution mode has to be set separately. The basic Trainer shares an ordinary validation process; it does not decide the evaluation method of every experiment.

A loss that fell on one batch does not mean that we can choose that model next. To know the performance of a reconstruction model, we have to compute a metric for the same purpose over the whole validation data and compare it with the previous model. So `run_epoch` resets the log of the epoch to run and records the loss for every batch, and `run`, after a training epoch ends, switches to evaluation mode and performs validation if there is a validation loader. The values recorded per batch can be used to aggregate the metric of the epoch, but if their definitions differ, as with the consistency loss of training and the reconstruction loss of validation, they must not be compared as if they were a single figure on the same graph. When validation ends, it returns to training mode. The scheduler, too, runs per batch or per epoch depending on the settings.

What `check_better` receives in the existing implementation is the mean of the loss over validation batches; if there is no validation loader, the training record is used. Say there is a batch of 32 samples with a mean error of 0.1 and a batch of 1 sample with an error of 0.9. Averaging the batch means again gives 0.5, but the mean over all samples is (32×0.1+0.9)/33, about 0.124. Which aggregation the metric to be compared in the research requires has to be decided separately. In particular, as in classifying imbalanced events, the model with the low loss and the model with the good detection metric may not always be the same.

The basic Trainer thus calls the computation at set times, gathers the results and compares models. But when an experiment for which checking the loss was enough during development is run for dozens of epochs on a server, we will want to save a file when a good model appears, and to stop and resume training. There is no need to modify the classification or reconstruction steps already written for this. `check_better`, which judges a good model, and `logging`, which records batch results, are separate, so let's think about whether new features can be added using these points.

[Trainer implementation](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/_trainer.py) / [Experiment materials](https://github.com/zae-park/zae-park.github.io/tree/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series)
