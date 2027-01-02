---
title: "zae-engine: Converting Dimensions While Keeping a Module's Computation"
lang: en
translation_key: zae-engine-dimension-converter
date: 2026-12-21 12:01:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 4
mathjax: true
summary: "Replacing operations that depend on spatial dimensions while keeping module paths and the structure of the computation."
---

Earlier, we added SE attention to the blocks of an image CNN and composed a skip AutoEncoder from the same CNN assembly structure. Now suppose we want to use these ideas for ECG classification and reconstruction. For 32×32 images, we reduced and restored height and width; for ECG of length 512, the time axis has to be reduced and enlarged again. The idea of connecting deep features with intermediate ones is the same in both cases, and SE, which finds which features matter per channel, can also use the same principle.

But a signal of shape [B,C,L] cannot be passed to PyTorch's image convolutions, because an image has height and width while an ECG has a single time axis. Do we have to provide a separate class for every number of spatial axes when designing a model? This article looks at how `DimConverter` in zae-engine deals with this problem by using the structure of an existing model.

## The same computation with different spatial axes

Let's first think about SE (Squeeze-and-Excitation) for signals. If we have obtained 64-channel features from one ECG input through convolutions, we can observe 64 kinds of features at every time point of the signal. The model uses the overall activation of each channel to decide how much to emphasize that channel. An image is merely spread over height and width; finding a coefficient per channel and multiplying it with the original features is the same.

SE for signals can use Conv1d and AdaptiveAvgPool1d, and SE for images Conv2d and AdaptiveAvgPool2d. The clearest implementation is to write the two classes independently. Kernels or averaging policies specialized for each dimension can also be written directly. But when the internal formula of SE changes, both have to be modified together. If an experiment that multiplies the channel coefficients and then adds the original back is applied only to the signal class, for example, the two classes merely have similar names and no longer share a structure.

Here we want to separate the operations that vary with dimension from the computation structure that does not. Let's first find these two kinds of code in the actual forward.

In the [actual code of SE1d](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py), the input `x` appears twice.

```python
def channel_wise(self, x):
    vec = self.relu(self.fc(self.pool(x)))
    vec = self.sigmoid(self.fc2(vec))
    return vec

def forward(self, x):
    return x * self.channel_wise(x)
```

`channel_wise` above shows pooling, convolution and activation, but what to notice in `forward` is the final multiplication. x is used in the path that makes the coefficients, and it is also what the coefficients are applied to. If we simply list all the layers in order when changing the dimension, we may be able to run up to obtaining the coefficients, but this multiplication would disappear.

If the class is being written for the first time, we can also have the constructor choose modules that match the dimension. It could take a factory, for example, and create the Adaptive Pooling of that dimension in `self.pool`, and Conv1d or Conv2d in self.fc. Then only one forward is written, and asymmetric kernels or padding can be chosen at creation too. For newly developed models, this is one of the most explicit ways.

But what if we are given an already completed model as input? If we want to change not only SE but also the convolutions inside several residual blocks and the decoder in the same way, we have to modify constructors so that each class takes the dimension setting and passes it to its child classes. If the models or blocks already in use do not support this way of creation, introducing a factory is itself a large change.

`DimConverter` aims to solve this problem after the model has been assembled. **It leaves the forward computation as it is, and replaces only the child modules that depend on the number of spatial axes, under the same names.** What remains is the problem of finding which of the existing modules are to be replaced.

## Computation that carries on because the names stay the same

A PyTorch module has `named_modules()`, which lists the children registered on it. If there is a block in an encoder stage and conv1 under it, the nested path tells us where each module is. This structure is a module tree needed for managing parameters or moving devices, and does not necessarily represent the actual order of execution. When the original input is used in two paths at once, as in SE above, or when results are added, as in a residual, connecting the registered layers in a line cannot reproduce the same computation.

Then, when we find a Conv1d in the tree, why not put a Conv2d in its place, and find AdaptiveAvgPool1d and change it to 2-D pooling under the same name? When the outer forward calls `self.pool(x)`, it will refer to exactly the same path as before. For this we have to find out which creation arguments of the existing module, such as the number of channels, kernel size and stride, are also used by the target constructor.

The existing code stores module paths and uses a correspondence table of convertible types. The example below converts a single independent SE and then checks which modules remain at the same paths in the original and the new model. Note that the signal class as a whole is not renamed to a different class.

```python
import torch
from torch import nn
from zae_engine.models.converter.dim_converter import DimConverter
from zae_engine.nn_night.blocks.spatial_attention import SE1d

signal = SE1d(64, 8)
image = DimConverter(signal).convert("1d -> 2d")
for path, layer in signal.named_modules():
    other = image.get_submodule(path)
    print(path, type(layer).__name__, type(other).__name__)
```

`find_convertable` traverses `named_modules()` and collects candidates for conversion by path. `dim_correction` finds in `correction_map` the `AdaptiveAvgPool2d` that corresponds to the `AdaptiveAvgPool1d` of `pool`. An output size of 1 makes both axes length 1 for images. Despite their names, `fc` and `fc2` are not `Linear` but convolutions equivalent to 1×1. Each becomes `Conv2d`.

Let's follow the single layer `fc`. `const_getter` reads the attributes listed in the original's `__constants__`, and uses as creation arguments only the items whose names also appear in `__init__.__annotations__` of the target constructor. The channels 64 and 8 are integers, so they stay the same, and `kernel_size=(1,)` becomes `(1, 1)`. `apply_new_dict` puts the new object in the corresponding place of a deep copy. If the path is `0.fc`, it first goes down with `get_submodule("0")` and changes the `fc` in it. The `fc` of the original still takes signals.

![Comparing the 1-D and 2-D modules at each child path of SE1d](/diagrams/zae-engine/se-tree-en.svg)

**[Figure 1]** — pool, fc and fc2 are replaced under the same names, so the outer forward calls the same paths for both inputs.

The important information in this figure is that the names pool, fc and fc2 are kept in the new model. Because the actual forward of the model calls those paths, the connections of the computation are kept even if the types of the internal modules change. Conversely, there is no reason to replace modules such as ReLU and Sigmoid, which can be used as they are whatever the number of spatial axes.

Now let's check that the two inputs are really processed with the same meaning. Set the length of the signal to 128 and the height and width of the image to 56, both with 64 channels. Making the coefficient per channel has to summarize all spatial positions, and that coefficient then has to be multiplied with the original input. We therefore have to check not only the size of the output tensor but also that of the coefficients.

```python
for layer, shape in [(signal, (2, 64, 128)), (image, (2, 64, 56, 56))]:
    x = torch.ones(shape)
    hidden = layer.fc(layer.pool(x))
    gate = layer.channel_wise(x)
    print(tuple(hidden.shape), tuple(gate.shape), tuple(layer(x).shape))
    assert gate.shape == (*shape[:2], *((1,) * (x.ndim - 2)))
    torch.testing.assert_close(layer(x), x * gate)
```

The intermediate values compressed into eight channels are [2, 8, 1] and [2, 8, 1, 1]. When `fc2` restores 64 channels, the spatial axes of the coefficients all have length 1. Thanks to broadcasting, in which PyTorch expands these axes to match the input size in the multiplication, the outputs are [2, 64, 128] and [2, 64, 56, 56].

![Spatial averaging, channel reduction and expansion, and multiplication with the original for a signal and an image](/diagrams/zae-engine/gates-en.svg)

**[Figure 2]** — After global average pooling (GAP), the channels change 64 → 8 → 64. The sigmoid coefficients are multiplied with every spatial position of the original input.

The computation so far was possible because the averaging part was registered as an Adaptive Pooling module. But models are not always written this way. If the original signal forward had called `x.mean(dim=2, keepdim=True)`, for example, there would be no separate pooling object to find in the tree. Changing only Conv1d to Conv2d does not make that code average over all the spatial axes of an image.

What is trickier is that the model can run even with the wrong operation. If only the height is averaged in an image, a value remains per column, yet the broadcasting condition can still be satisfied. We can see this difference by directly computing a 3×3 matrix of one channel.

```python
x = torch.arange(1., 10.).reshape(1, 1, 3, 3)
bad = x.mean(dim=2, keepdim=True)
good = x.mean(dim=tuple(range(2, x.ndim)), keepdim=True)
assert (x * bad).shape == (x * good).shape == x.shape
print(bad[0, 0, 0, :3].tolist(), good[0, 0].item())
```

Averaging only over height gives the mean of each column, `[4.0, 5.0, 6.0]`. The mean over all spatial axes is the single value 5. So if we keep only the output size in the check above and drop the coefficient size, this is exactly the kind of error we miss.

![The overall mean 5 and the column means 4, 5 and 6 of a matrix filled from 1 to 9](/diagrams/zae-engine/mean-en.svg)

**[Figure 3]** — Both results can be multiplied with the original. To obtain one coefficient per channel, all spatial axes have to be averaged.

## Using a whole model for signal processing

The examples above show what to check in dimension conversion. First, is a module of the desired type created at the same path? Second, do the input and output match? Third, even if the output size is the same, is the meaning of what is computed inside preserved? The last condition can be compared only by observing intermediate values for example inputs.

Let's widen the scope to the skip AutoEncoder used in the previous article. The image encoder composes the features of each stage with Conv2d and MaxPool2d, and the decoder uses ConvTranspose2d. To apply the same structure to signals, each of these operations has to change to its 1-D version. Taking out the features collected in the encoder in reverse order and concatenating them along the channels with values of the same resolution in the decoder, by contrast, can be used as is for signals with a single time axis.

In an earlier experiment that ran the converted model on an input of [2,1,256], the output was [2,2,256]. When the skip structure for images is moved to the time axis, the length goes through 256, 128, 64, 32 and 16 in four reductions and is enlarged again in the opposite order. Encoder and decoder features at the same position have to have equal spatial sizes apart from the channel axis. In this configuration, that relation was kept. Actual reconstruction performance was not compared.

![Comparing the resolutions of image and signal AutoEncoders with the same skip structure](/diagrams/zae-engine/transfer-en.svg)

**[Figure 4]** — The batch axis is omitted. Even when the two spatial axes of an image become the length axis of a signal, the same stages are connected.

In Figure 4, the notation of spatial resolution has changed, but the connections that enlarge the deep features again and merge them at intermediate resolutions are kept. It is hard to conclude from this result, however, that every 2-D model can be converted into a 1-D model with the same meaning.

This is because each dimension can have independent settings. If the kernel size for images is (3,5), for example, which size should be chosen in the 1-D conversion? In the fixed implementation, `const_getter` removes the last element of a tuple when reducing and repeats the first value when expanding. The setting (3,5) can thus be changed to (3,), but this does not mean that it is the appropriate time range in every study. Operations not included in the type table, and fixed-axis operations written directly in the forward, have to be changed separately too. Nor are all constructor options passed on as is; only the items of `__constants__` that can be read by the target constructor are used, so non-default options need to be checked explicitly.

Transferring weights is also a separate problem. A 3×3 kernel trained in 2-D observes nine different positions in space. How to map this to a time kernel of length 3 depends on the meaning of the learned values and the data used. The current conversion code creates the corresponding new modules and puts them in place in a copy of the model, but it does not convert and restore the weights of the replaced modules. Experiments that retrain the weights after the structural change therefore have to be distinguished from experiments on transfer learning.

For real signals, the sampling rate matters too. A kernel of length 3 processes three measurements in a 250 Hz signal (4 ms between samples), while in a 1000 Hz signal the same three values are 1 ms apart. Assuming a dilation of 1, the time between the first and last samples is 8 ms and 2 ms respectively. Which phenomena should be observed together when changing the spatial range used for images to a time axis is for the researcher to judge. The purpose of dimension conversion is not to automate that judgment but to make it possible to reuse the computation structure of an existing model in line with it.

In research that turns an image AutoEncoder into one for signals, then, we first have to judge whether the structure we want to share is meaningful on the time axis too, and after conversion check the range of intermediate features and kernels and the initialization of the new parameters. Up to here, we have checked that the model's output size and computation structure match what was intended. We do not yet know whether noise is actually removed. Now the input and clean target signal composed in the first article have to be passed to this model, the loss computed and the newly initialized parameters trained.

[DimConverter](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/converter/dim_converter.py) / [Experiment materials](https://github.com/zae-park/zae-park.github.io/tree/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series)
