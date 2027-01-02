---
title: "zae-engine: Designing Add-ons That Extend the Training Environment"
lang: en
translation_key: zae-engine-trainer-addons
date: 2026-12-21 12:06:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 6
mathjax: true
summary: "Separating training computation from the execution environment with dynamic inheritance and method delegation."
---

In the previous article, we separated the computation of ECG classification and reconstruction experiments into `train_step` and `test_step`. Suppose we have now checked the first few results of the reconstruction experiment and want to run longer training on a server. Unlike locally, where we only looked at the printed loss, on a server we may want to follow training over time remotely and to keep the improved model as a file while dozens of epochs run. Depending on the device, we may also apply mixed precision to reduce memory use.

These features are not for composing a new reconstruction objective function. They can also be applied in common to both the Classify and Restore written earlier. But if we start adding them to the Trainer one by one, settings for many kinds of experiment environments again gather in the base class. This article looks at the add-on structure of zae-engine, which extends features selectively without changing the methods of the basic Trainer.

## Where to extend recording and saving

The simplest way is to add options for logging or saving to the constructor of the basic Trainer. `logging` and `check_better` can branch to the feature only when the option is specified. All the order of execution is in one file, so while there are only one or two features, the flow of the code is easy to read. But if a second logging service is added or we want to use a different storage format, we keep modifying the constructor and internals of the basic Trainer. We have separated the computation an experiment needs, yet the rest of the execution environment gathers in one class.

With composition, we can create separate logger and storage objects and pass them to the Trainer. This has the advantages that external objects are easy to replace in tests and that the constructor shows which services are depended on. But the Trainer's code still has to show at which point in training the objects are called. Passing the loss of every batch can be handled as a simple event, but to save only when the model improves on the previous lowest loss, we need a separate event that is given the result of the comparison or the previous state. Designing the timing and arguments of callbacks first, with such differences in mind, is also possible.

When the Trainer already provides `logging` and `check_better` as separate methods, it is also natural to extend those methods themselves. With inheritance in Python, we can call the existing method and then perform additional work. But if every possible combination is named and made into a class, such as a classifier with only recording, a classifier with recording and saving, and a reconstructor with only saving, research code multiplies again with the combinations of environments.

zae-engine decides the definition of this class when it is actually composed. `AddOnBase.apply`, the common contract of add-ons, takes a base class as its argument and returns a new class that inherits from it and overrides the features needed. Two features can be added to the reconstruction experiment class, for example, as follows.

```python
from zae_engine.trainer.addons import StateManagerAddon, WandBLoggerAddon

Experiment = Restore.add_on(StateManagerAddon, WandBLoggerAddon)
# Experiment is the extended Restore class, not an instance.
```

Inside `Trainer.add_on`, `base_cls = add_on.apply(base_cls)` is run in the order given. The first call makes TrainerWithStateManager, which inherits from Restore, and the second makes WandBLogger, which inherits from that class. Only when this class is then created with the model, device, optimizer, scheduler and necessary settings do we have one experiment instance. The implementation of the model's step stays as it is, and an outer method lookup path is added.

![Dynamic class composition and method lookup](/diagrams/zae-engine/addons-en.svg)

**[Figure 1]** — Features are added further down. The upward arrows are the paths by which each method delegates to the basic implementation.

When a batch actually runs and returns a loss, which methods are executed? Figure 1 shows the path that looks up methods from the bottom toward the top. WandBLogger is outermost, so calling `logging` first reaches the overriding method that handles external transfer. `super().logging(step_dict)` inside it is passed on to the implementation of the basic Trainer if neither the saving class nor Restore has the same method. After the original internal log has been left, the values are sent if an external service is configured.

The return value of a step cannot always be used for transfer as it is, however. The existing WandBLogger implementation calls `.item()` on every tensor. In the reconstruction experiment, loss, fit and agree are all scalars, so there is no problem, but if we try to record a whole predicted waveform or features in the same dictionary, it fails because they cannot be turned into a single number. For external logs, how the scalars and arrays to be observed are recorded has to be defined separately. Nor is there a guarantee that the whole training loop continues normally if external transfer fails, even if the internal log has already been left. Depending on how far logging is treated as essential work, a policy for handling exceptions is needed too.

`check_better`, by contrast, is a method first overridden by StateManager. This add-on has the basic Trainer compare the current loss first, and saves only when an improvement is confirmed. If the previous lowest loss is 0.42 and the current loss is 0.35, there is something to save. If the same 0.35 comes in again, it is not a new improvement and is not saved. In an earlier experiment, the results were True and then False, and the model, optimizer and scheduler were saved to the files model.ckpt, optimizer.zae and scheduler.zae respectively.

Saving only the weights and saving the state of these three objects have different purposes. For evaluation or inference alone, only the weights of the trained model may be needed, but to resume training, states such as the moving averages accumulated in Adam and the current learning rate matter too. The current `load_state` checks whether each file exists and loads the corresponding state. If only the model file exists, for example, the model is loaded, and where the optimizer and scheduler files are missing, the existing state remains. This is not a guarantee that the whole checkpoint is restored to one consistent point in time. In particular, `run` in the previous article checks for improvement and then updates a per-epoch scheduler. If StateManager saves at the time of that check, the scheduler update for the next epoch is not yet reflected. Research that wants even the data order, random state, epoch count, learning rate just before and after saving, and consistency of the files to be identical needs separate management.

What happens, then, if two extensions override the same method? Here we have to understand the MRO (Method Resolution Order), the order in which Python looks for methods. In an earlier experiment that verified the call order of two recording features without actually calling external services, the add-ons First and Second were applied in turn. Each class they created recorded its own name in logging and then called super.

The front of the MRO was `SecondLayer → FirstLayer → Restore → Trainer`, and the observed result was `['second', 'first'] 1`. The last number is the count of records left in the basic Trainer. The feature registered later is called first, but because both methods delegate to super, the existing internal log remained too. If the outer feature does not call super, on the other hand, the features inside it are not run. In initialization, too, if the outer class consumes a setting of the same name first, the setting may not reach the inner class. Being able to combine add-ons does not mean that order and interaction need no consideration.

The two cases so far use the result of a finished training computation or the existing comparison. Can this boundary also be used when we want to change the very process by which the model computes a batch?

## Extensions that change execution itself

One important case of changing the experiment environment is mixed precision. If we try to increase the input length or the number of samples in a batch in the same reconstruction research, the memory needed to store intermediate features and gradients can become a burden. Performing some operations at lower precision generally leaves room to reduce memory use and computation. Simply changing every value to FP16, however, can cause problems with the representable range for small gradients or large values.

Let's think about what loss scaling means. Suppose, for the sake of explanation, that an actual gradient is 0.00001. Instead of computing this at low precision, if we backpropagate with the loss multiplied by 1024, a gradient that mathematically corresponds to 0.01024 is computed. At the update, we have to divide by 1024 again to match the scale of the original objective. If the enlarged value were used for the update as is, the effect would differ from the learning rate set by the researcher. If invalid values such as overflow occur, that update can be skipped and the scaling value to use next adjusted.

PyTorch's autocast selectively applies precision to operations performed within its scope, and GradScaler manages loss scaling and the update process in FP16 training. The important point is that this scope has to apply from the time the model is called, before backpropagation. Applying low precision belatedly to a loss already passed to logging after all computation has finished does not reduce the memory used by the forward pass.

While the earlier add-ons used the results of certain methods, PrecisionMixer overrides `run_batch` itself. After moving devices and switching modes, it calls the same train_step as before inside the autocast scope, and once it has obtained loss from the returned dictionary, performs backward, step and update with the scaler outside the scope. Comparing the order of basic training and FP16 execution side by side in Figure 2 shows what changes.

![Comparing basic training with the autocast scope and GradScaler calls of FP16](/diagrams/zae-engine/precision-mixer-en.svg)

**[Figure 2]** — Vertical arrows are the order of execution, and horizontal dotted lines are corresponding operations. In FP16, everything up to looking up loss is performed inside autocast.

The reconstruction model can still return the loss in the form `{"loss": fit + 0.25 * agree, ...}`. The researcher does not have to add precision code inside the forward or the objective function. But note that a feature that replaces `run_batch` as a whole does not automatically keep every policy of the existing loop.

The basic Trainer has gradient clipping, for example, but the override in this fixed version of PrecisionMixer does not. To add it, clipping has to be applied after removing the scaling, not directly to the enlarged gradients. The autocast in this version also specifies the dtype for FP16, so a setting named BF16 alone does not guarantee actual BF16 execution. There is also a path in which the per-batch scheduler is called even when scaler.step skipped the update, so experiments that have to match the learning rate to the actual number of parameter updates need to look at this behavior.

What was checked here is the source structure, showing where the basic Trainer and the FP16 path diverge. It must not be interpreted as an experiment comparing memory use, training speed or the convergence of several precision modes on an actual GPU. An add-on that is involved in the update itself has more common behavior to maintain than one for recording. A structure that overrides only the methods a new feature needs is useful, but we also have to understand the execution responsibilities those methods carry.

## Combining learning rate policies

We saw above that, in the FP16 path, the scheduler can be called even when the parameter update is skipped. This difference becomes more important when a learning rate policy is composed of several sections. Like precision, the learning rate can be composed independently of the objective function itself, but depending on when the schedule advances, the value used in an actual update can differ even with the same settings. Suppose we want a policy that starts with a small learning rate early in training, reaches the target learning rate after a certain section, and then decreases slowly. Warmup and cosine annealing can be written in a single scheduler, but each time the warmup section is replaced with another policy, the computation of both sections may have to be composed again.

`SchedulerChain` in zae-engine selects policies that each scheduler defines independently, according to sections of time. It is an execution control class separate from add-ons, and all the schedulers have to use the same optimizer object. The reason it checks not merely that they target the same parameters but that the Python object is identical is that one learning rate policy has to be applied to the parameter groups of the optimizer actually used in training.

If total_iters of the warmup is 4 and the cosine section is 12, for example, the cumulative transition point computed by the chain is 4 and the total length is 16. When `step` is called, it checks whether the internal counter equals the transition point and calls step on the current scheduler. The initial step that takes place when a PyTorch scheduler is created can also affect the state, however, so the learning rate used in the actual first update must not be concluded from the number of calls alone.

We also have to distinguish whether `total_iters=4` means four batch updates or four epochs. If one epoch has 100 batches, for example, four epochs correspond to 400 batch computations. When the batch size or the length of the dataset changes, we need to check whether the intended length of the warmup has changed. The basic Trainer has a setting that advances the scheduler per batch or per epoch, so the SchedulerChain we create has to be considered together with the unit in which it is called.

![Concept of a rising warmup section and a following section that decreases in a cosine shape](/diagrams/zae-engine/schedule-en.svg)

**[Figure 3]** — A concept diagram showing the shapes of the two policies. It assumes nothing about the actual value or continuity at the transition.

Drawing the warmup and cosine sections separately in Figure 3 means that the two policies play their roles in sequence. It does not mean that the last learning rate of the first section necessarily equals the first learning rate of the second. The value at the transition can differ depending on how the base_lr, start value and state of each scheduler are set. Particularly in comparison experiments where exact values matter, it is better to record and check the actual learning rate just before the optimizer update than to rely on a concept graph.

In this way, we can compose logs, checkpoints, precision and learning rate policies while leaving the objective function of the reconstruction model as it is. But we have not yet been able to judge whether the model saved because `check_better` found a new lowest validation loss is the one that best fits the purpose of the research. The per-time-point segmentation error of an ECG, for example, and the detection error when obtaining the heart rate have different meanings. So even if training execution and saving can now be shared, the problem of choosing an evaluation criterion that fits the purpose of the research remains.

[Trainer Add-ons](https://github.com/zae-park/zae-engine/tree/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/) / [SchedulerChain](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/schedulers/core.py) / [Experiment materials](https://github.com/zae-park/zae-park.github.io/tree/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series)
