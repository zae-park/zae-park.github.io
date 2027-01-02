---
title: "zae-engine: Designing Block-Based CNN Architectures"
lang: en
translation_key: zae-engine-model-builder
date: 2026-12-21 12:00:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 2
mathjax: true
summary: "Tracing how CNNBase handles depth and output channels separately, and checking which experimental conditions change when SE is attached outside a block."
---

In the previous article, we decided the input length and labels of the ECG and combined the preprocessing each experiment needs. This time, let's think about research that leaves the data as it is and changes only the model. If we have developed a new convolution block, we first want to know whether it performs better than the existing one, and whether the effect is the same when the model is made deeper. If anything other than the blocks being compared changes along with them, the results become hard to interpret.

To look at the principle of connecting blocks first, I take the image model ResNet as the example this time, because its changes in resolution and channels are well known. An ECG model has to process the time axis, so this image structure is not applied to the input as is. What we want to check here is the rule for repeating blocks and connecting output widths. The same rule can be used later to compose signal models.

If ResNet-18, ResNet-34 and a model with a new block are each written as a class, what we want to compare is the operation of the block, yet the stem that first processes the input, the boundaries of the stages that group blocks, and the head that computes the final class scores all have to be implemented or reviewed each time. The cost is more than that of one more experiment. Even when we think we are changing an existing model only slightly, we actually have to recheck things in several places, starting with the sizes of the tensors to be connected.

zae-engine, a PyTorch research framework, provides `CNNBase` to deal with such changes.[^1] Figure 1 shows three basic subjects of comparison together. ResNet-18 and 34 differ in how many times blocks are repeated, but the output size of each stage is the same. ResNet-50 uses the same repeat counts as 34, but its Bottleneck expands the output channels fourfold. Instead of writing this difference directly in code for each model, let's look at how to assemble models using the information blocks provide.

![Resolution, number of blocks and number of channels at each stage of ResNet 18, 34 and 50](/diagrams/zae-engine/stages-en.svg)

**[Figure 1]** — The common resolution is at the top; each row below gives repeat counts and output channels. The size and number of the planes are schematic. The stem has 64 channels, and the number of channels after global pooling equals that of S4.

## The contract of a block and model assembly

The most direct implementation is to copy the code of an existing model and put the new block in. If the new block needs a separate input, or the order of operations changes greatly across the model, writing it this way is in fact clearer. But if only the repeat counts change, there is no reason for every model to declare how many stages there are and where the resolution is reduced.

The opposite approach is to put conditions inside the block and choose between BasicBlock and Bottleneck. But a block is the unit of experiment in which new convolutions, attention or combinations of several branches will be tested. If a branch has to be added to a common block each time a new one is proposed, changes in the research logic and in the model assembly code are still not separated.

Let's first consider what information is needed from the point of view of the assembling code. How many convolutions a block uses is not information needed when calling the constructor of the next block. What matters is the number of channels and the spatial resolution the previous block returns, and the width on which the current block is based. If only this information is agreed, different blocks can be connected by the same stage-building code.

Let's call a group that repeats blocks at the same resolution a stage. If we directly write a model that puts three blocks in the first stage and finally predicts ten classes, we can start as follows. The three stages in between are omitted.

```python
from torch import nn
from zae_engine.nn_night.blocks.resblock import BasicBlock, Bottleneck

stage = nn.Sequential(
    BasicBlock(64, 64), BasicBlock(64, 64), BasicBlock(64, 64)
)
fc = nn.Linear(512, 10)
```

If we change only the class name here to `Bottleneck`, it fails from the second block. The second constructor argument, 64, is the base width, and the actual output of the first block is four times that, 256 channels. The second and third have to be changed to `Bottleneck(256, 64)`. Even if the later stage boundaries are matched too, if `Linear(512, 10)` remains at the end, it cannot be multiplied with [2, 2048].

If we make a child class per model and let the parent handle the input part and `forward`, the traversal can be shared. This division is useful if even the places from which intermediate outputs are taken differ between models. But what changes now is only the repeat counts of each stage and the kind of block. If every child declares the body and classifier again, the same multiple has to be written in two places far apart.

`CNNBase` reads that multiple from `expansion`, a class attribute of the block. **The block promises the width it will emit, and the assembling side uses that value as the input of the next layer.** Thanks to this, the assembly code does not need to count how many convolutions are in a block.

## Where the inputs of the first block and the rest diverge

Specifying input and output channels when assembling blocks is not difficult. But when the same block is repeated three times within a stage, the first block plays a different role from those after it. Think of entering Stage 2, where the resolution is halved and the channels are doubled. The first block receives a tensor that belongs to the previous stage. The later blocks receive tensors already matched to the new resolution and channels.

A residual block has to take this difference into account on two paths. While the main path transforms into the desired output, the shortcut passes on the previous representation. The two paths are finally added position by position, so if the size of only one is changed, they cannot be added. The first block, which handles the difference before and after the stage, may need a projection, but later blocks that keep the width of the current stage can pass the original on as is.

Instead of writing such conditions by hand in the definition of each model, we can create the first block first and compose the rest using its output contract. Let's follow how the actual tensors change, based on the three ResNet configurations above.

Given [2, 3, 224, 224] images, the 7×7 convolution and max pooling in `stem` each use stride 2 and reduce one side to 112 and then 56. The tensor `body` receives is now [2, 64, 56, 56]. Up to here, there is no need to know which block was chosen.

That changes when `body` is made. Shortened by omitting the group count and normalization arguments, the call in `make_body` is as follows.

```python
def stage_for(block, incoming, width, count, stride):
    first = block(incoming, width, stride=stride)
    rest = [block(width * block.expansion, width)
            for _ in range(count - 1)]
    return nn.Sequential(first, *rest)
```

The first block absorbs the difference between the previous output and the new stage. The first stage with Bottleneck has stride 1 but still changes 64 channels into 256, so the shortcut that adds the input also needs a 1×1 convolution. In the second stage, the base width grows to 128. The first block changes [2, 256, 56, 56] into [2, 512, 28, 28]. Both the 3×3 convolution of the main path and the 1×1 convolution of the shortcut have to use stride 2 for the same positions to be added.[^3]

The remaining blocks receive the already expanded channels and use the default stride of 1. If the first block were simply duplicated, not only would the input channels not match, but the resolution would keep shrinking. Conversely, if blocks are added to this repeated section, the output of the stage stays the same.

![Comparing the two convolutions of a repeated basic block and the three of a bottleneck with their shortcuts](/diagrams/zae-engine/blocks.svg)

**[Figure 2]** — Repeated blocks of the first stage. The numbers are kernel sizes and output channels. The shortcut on the right adds the input as is. Normalization and intermediate activations are omitted.

The effect of the 1×1 convolutions on both sides of Bottleneck is also visible at this point. With one group, the weights of the three kernels are 16,384, 36,864 and 16,384, a total of 69,632. If the input and output were both kept at 256 and processed with two 3×3 convolutions, 1,179,648 would be needed. This is not a figure for direct comparison with the 64-channel BasicBlock. What the bottleneck saves is spatial operations on wide channels, and the tensor sent to the next block is still wide.

## Composing depth and channels independently

Once the first block of a stage and the repeated blocks are distinguished like this, we can think of changes in model design in somewhat smaller units. Compared with a model with repeat counts [2,2,2,2], such as ResNet-18, a model with [3,4,6,3] has eight more blocks. But the fact that there are four stages, and the growth of the base width, are the same. There is no reason to modify the stride of the first block or rewrite the final classifier to make a deeper model.

The difference between BasicBlock and Bottleneck, on the other hand, cannot be understood from repeat counts alone. If the base width of a stage is 64, the output of BasicBlock is also 64, but that of Bottleneck is 256. This difference propagates not only to the first block of later stages but all the way to the final classifier. `CNNBase` uses the block's `expansion` when creating stages, and uses the same value when deciding the input size of the classifier. Numbers in two different places are thus determined by a single promise.

Below, three models are actually composed, and the sizes after each stage and the input of the final classifier are printed. Since they start with the same input images and the same number of classes, we can see the differences due to how the models are assembled. What this experiment measures is not accuracy but whether all the blocks still connect in a new configuration.

```python
import torch
from zae_engine.models.builds.cnn import CNNBase
from zae_engine.nn_night.blocks.resblock import BasicBlock, Bottleneck

x = torch.zeros(2, 3, 224, 224)
with torch.inference_mode():
    for block, counts in [(BasicBlock, [2, 2, 2, 2]),
                          (BasicBlock, [3, 4, 6, 3]),
                          (Bottleneck, [3, 4, 6, 3])]:
        net = CNNBase(block, 3, 10, 64, counts).eval()
        z = net.stem(x)
        shapes = []
        for stage in net.body:
            z = stage(z)
            shapes.append(tuple(z.shape[1:]))
        print(sum(counts), shapes, net.fc.in_features, tuple(net(x).shape))
```

In the first two runs, the number of blocks grows from 8 to 16. The outputs of both are, in order, [64, 56, 56], [128, 28, 28], [256, 14, 14] and [512, 7, 7]. The batch axis is omitted. The last run keeps 16 and changes only the block. The spatial sizes are the same, and only the channels change, to 256, 512, 1,024 and 2,048.

In the final part that handles classification, `pool` averages each channel into one value and `flatten` keeps the batch axis. The input channels of `fc` are `64 * 2**(4 - 1) * block.expansion`, which gives 512, 512 and 2,048 in turn. The output is [2, 10] for all three models. Unlike the depth experiment, then, the block replacement experiment also includes a change in the number of classifier parameters. The same number of blocks alone does not mean that the amount of computation is controlled.

## Attaching SE to a block whose addition is done

What should we do, then, when we want to add attention to an existing block? It would be good to compare two positions for the attention, still without copying the whole model. Here, however, we need to distinguish the hypotheses to be tested first. If attention is put in the main path of the residual, the shortcut passes on the existing representation as is. If it is put after the two paths are merged, it adjusts the channels of every representation passed through the block. Both can be called models with SE, but they are not the same computation.

If the inside of the block does not have to change, it is simpler to attach a subsequent operation to the result of running the original block, because the existing residual connection, initialization and input channels do not have to be reimplemented. To test the hypothesis that adjusts only the main path, on the other hand, we have to modify the internal forward or define a separate block. `se_injection` in zae-engine is used to add an operation consistently outside the various blocks defined earlier. Let's check concretely in the next example which position that means.

This time, let's adjust the strength of channels per image while keeping their number. Squeeze-and-Excitation (SE) summarizes how active each channel is with a spatial average, and then learns from these values a coefficient to apply to each channel. From [2, 64, 56, 56] we obtain [2, 64, 1, 1], and with a reduction ratio of 8, for example, two 1×1 convolutions reduce 64 channels to 8 and restore them. The coefficients that have passed through the final sigmoid are multiplied with the original features channel by channel. This is an example to explain the principle of channel adjustment; the number of parameters under the actual injection settings is checked in the experiment below. If the coefficient of some channel is 0.25, `[[2, 4], [6, 8]]` in that channel becomes `[[0.5, 1], [1.5, 2]]`.[^4]

If SE is attached after an existing block as in Figure 3, which value is this coefficient multiplied with? Take one position where the main path is 2 and the shortcut is 6, and use the same coefficient 0.25. If only the main path is multiplied, the sum is 6.5. If the whole is multiplied after the addition and ReLU, it is 2. To experiment with the former, we have to open up the residual block. With the latter, there is no need to modify both block implementations.

![A structure in which the existing block becomes the first child of a Sequential and SE is added as the second](/diagrams/zae-engine/injection-en.svg)

**[Figure 3]** — What SE receives is the block output, after the shortcut is added and ReLU is applied.

`se_injection` looks for the two residual block types in `body[i][j]` and prepares an SE with `blk.ch_out * blk.expansion` channels. It converts the 1-D SE for images and then replaces the original position with `nn.Sequential(blk, se_module)`. Even a new block that satisfies the width contract is left out of the injection if this type check does not match it.[^2]

```python
from zae_engine.models.foundations.resnet import se_injection

model = CNNBase(BasicBlock, 3, 10, 64, [2, 2, 2, 2])
old = model.body[0][0]
before = {id(p) for p in model.parameters()}
wrapped = se_injection(model)
assert wrapped is model and model.body[0][0][0] is old
assert all(id(p) not in before for p in model.body[0][0][1].parameters())
opt = torch.optim.SGD(model.parameters(), lr=0.1)
```

In a [CPU experiment at a fixed version](https://github.com/zae-park/zae-park.github.io/blob/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series/data/02-cnn.json), the BasicBlock model grew from 11,186,378 to 11,362,618 parameters, and the Bottleneck model from 23,555,018 to 28,601,898. These are measurements at a fixed commit and may differ if the SE constructor changes.

What to note here is that `se_injection` is not a function that makes a separate model but one that replaces the child modules of the original. If we write code that stores the model before and after injection in two variables to compare them, both variables point to the same object. The existing block goes into the Sequential as it is, so the parameter objects themselves are kept, but `.0`, which indicates the internal path, is added to the keys of the checkpoint.

Nor does the optimizer notice this change automatically. If SE is injected after SGD has already been created, the new SE weights may not be included in the weights the existing optimizer manages. Even if the model's output is computed normally and the loss decreases, the very attention we added may not be trained. It is therefore safer to make the control and the experimental model separately from the same initial weights, insert the needed operation into only one of them, and then create each optimizer.

That the number of parameters differed in the CPU experiment is also important information in this comparison. Adding only SE does not make all the other experimental conditions equal. Attaching an operation that makes coefficients in the same way to Bottleneck, which has many channels, can increase the parameters much more than attaching it to BasicBlock. If accuracy improved in some model, the effects of both the operation's structure and the number of parameters have to be considered.

With `CNNBase`, we change the block when studying the operation of a block, and the repeat counts per stage when studying depth. In comparison experiments, we still have to look separately at conditions that change along with them, such as the number of parameters or the amount of computation. The classifier assembled so far averaged the features of the last stage and turned them into ten class scores. To make outputs that correspond to each position of the input, as in the segmentation or denoising of the first article, we need the features before this average. Could the blocks and connection rules we have just made be used as they are in a reconstruction model too?

[^1]: [CNNBase](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/builds/cnn.py)
[^2]: [ResNet foundations](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/foundations/resnet.py)

[^3]: [Residual blocks](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/resblock.py)

[^4]: [Attention modules](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py)
