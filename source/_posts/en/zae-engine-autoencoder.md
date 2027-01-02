---
title: "zae-engine: Reusing the Encoder and Extending the Model Architecture"
lang: en
translation_key: zae-engine-autoencoder
date: 2026-12-21 12:03:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 3
mathjax: true
summary: "How to reuse the assembly structure of a CNN to compose reconstruction models and a probabilistic latent space."
---

The ResNet example in the previous article ended with class scores of shape [2,10] from two images. But if we take a noisy image as input and restore the original, or classify each pixel, the output needs spatial axes again. It is the same as in ECG, where the meaning of the output differs between guessing the type of one beat and restoring a 512-point signal. Here, let's use the image blocks of the previous article as they are and build a structure that can restore the spatial positions of the output.

Do we have to define the encoder from scratch as well, then? This article looks at how the AutoEncoder in zae-engine uses the CNN assembly structure, and how it deals with intermediate features and probabilistic latent representations.

## Using the classifier's assembly structure as an encoder

A classification model takes a global average of the many-channel features extracted at the last stage and turns it into class scores. Since we want the same class predicted wherever in the image a certain pattern appears, summarizing spatial positions can be a natural design. In image reconstruction, by contrast, the pixel values at specific positions have to be preserved or improved. Even if an image is made of the same pixels, it is not a good reconstruction if their positions are swapped.

Both models first observe patterns in small regions and can use information from wider regions in later stages. In fact, the blocks and stages defined for the classifier already implement the ability to make such features. The idea is not to reuse even the part of the classifier that yields class scores, but to share the process before it, which makes features at several resolutions.

The simplest way is to copy the code that assembles the body in the classifier and write a separate encoder class. Since the encoder's forward is designed only for the reconstruction model, this has the advantage that no unnecessary classification output is computed. But while both classes repeat the same blocks and increase channels at every stage, adding a new block or a stage assembly rule requires both implementations to change together.

The AutoEncoder in zae-engine does not assemble an encoder separately; it creates a CNNBase and then changes part of its structure. First, the stem of the classifier greatly reduces the spatial resolution with a stride-2 convolution and pooling. For images of 32×32, using this part as it is can bring the spatial size down to 8×8 before the body. Reducing computation is useful for classification, but to restore the boundaries at each position in a small image, we also need features obtained at the initial resolution.

So the stem is replaced with `Identity`, which passes the input on as is. But once the stem disappears, the base number of channels it used to make disappears too. If the base width is 8 and the input has 1 channel, the first block now has to receive the 1 channel of the original instead of 8. This is why the first stage is composed again with `encoder.make_body`. The input and output widths of the later stages can use the existing assembly rules. If this second change is missed, the input channels do not match from the start.

![Comparing the stem and the input of the first block between CNNBase and the recomposed encoder](/diagrams/zae-engine/encoder-en.svg)

**[Figure 1]** — Identity is used so that the stem does not reduce the resolution, and the first convolution receives the single channel of the original.

## From hooks to the decoder

With the stem and first stage modified, we can obtain features close to the original resolution. But the ordinary return value of CNNBase is still the classification scores. We cannot finish by passing that return value to the decoder. We have to decide separately how to access the features at intermediate resolutions.

If the encoder's forward is changed to the form `return deepest, skips`, for example, the deepest tensor the decoder will receive and the tensors for skip connections (connections that pass intermediate encoder features directly to the decoder) appear explicitly. When implementing a dedicated encoder from scratch, this is easy to read, and it is clear where features are emitted. But if the return value is changed while the existing CNNBase is also used as a classifier, other places that call the classification code are affected.

Another way is for AutoEncoder to traverse each stage of `encoder.body` directly and put the needed results in a list. This also avoids the head operations of the classifier. But the original forward has to be reproduced separately, and if information not in a stage's return value is needed, such as a point inside a block, yet another approach is required.

Here we use forward hooks, which can observe the input or output of a given module when it runs. AutoEncoder itself calls the forward of CNNBase, and the hooks keep the needed tensors in a list. Blocks and assembly rules are shared and the return contract of the classifier is kept as is; in exchange, which module the hooks are registered on becomes important.

In particular, for UNetBlock in this implementation, which uses skips, a hook is registered on `relu2` of the first block of each stage and `input_tensor[0]` is kept. On the last stage, an output hook is registered regardless of the skip setting, to obtain the deepest features. Why not simply take the final output of every stage? Because a stage of UNetBlock downsamples internally, the resolution we want for the skip differs from the resolution of the stage's final output. We therefore have to choose where to collect features at the intermediate resolution that will correspond to the upsampling result. Since relu2 operates in place, the tensor reference held by the hook must not be interpreted as an independent copy of the values before activation either.

In an earlier experiment run with four UNetBlock stages, 8 base channels and an input of [2,1,32,32], the following tensors were collected. Two images enter as a batch, and the batch axis is omitted in the table.

| Where collected | Channels | Spatial size |
|---|---:|---:|
| Stage 1 | 8 | 32×32 |
| Stage 2 | 16 | 16×16 |
| Stage 3 | 32 | 8×8 |
| Stage 4 | 64 | 4×4 |
| Output of the last stage | 64 | 2×2 |

![A U-shaped structure in which the upsampling result and the relu2 input are concatenated at four stages and a decoder block then halves the channels](/diagrams/zae-engine/skip-en.svg)

**[Figure 2]** — Sizes are channels × side². At ∥, two features of the same resolution are concatenated. The two numbers in the green blocks on the right are the input and output channels of the decoder.

When the actual forward is called, the CNN's classification output is computed too, but the decoder does not use it. The last element of the stored list, [2,64,2,2], is taken out and passed to the bottleneck. The bottleneck expands the channels to 128, and the decoder starts after it. This implementation uses the existing forward almost as it is, at the cost of an unused head computation that remains.

Next, let's read from the merging part at the very bottom of Figure 2. The first transposed convolution upsamples [2,128,2,2] to [2,64,4,4]. The features of Stage 4 kept earlier are also [2,64,4,4]. Concatenating the two tensors along the channel axis gives [2,128,4,4], and the decoder block that follows brings the channels back to 64. By the same rule, encoder features of 32 channels are used at 8×8, 16 channels at 16×16 and 8 channels at the final 32×32.

Simply adding the two tensors is also possible. With addition, the number of channels does not grow after merging, but we have to assume that the channels of the two representations correspond to each other. Concatenation keeps the two representations in separate channels and lets the following convolution combine their information. In exchange, the first block of the decoder has to be composed to receive twice the input channels. If skips are off, only the upsampling result comes in, so half as many input channels are enough. This is why the code that creates the AutoEncoder's decoder specifies different input widths depending on the skip setting.

This approach also places a condition on the spatial size of the input. If there is a remainder when pooling reduces the size, as with images of odd size, enlarging by the same ratio may not give back the encoder's original size. In concatenation the channels may differ, but the height and width have to be equal, so separate handling such as padding or cropping is needed. The list of hooks is also cleared at the start of every forward, and only the features collected for one input are used, in reverse order.

Finally, a 1×1 convolution turns the 8 channels into the number of output channels specified by the research, and a sigmoid is applied. That both the basic AutoEncoder and the skip AutoEncoder output [2,2,32,32] in the experiment confirms that this assembly was done correctly. Two models outputting images of the same size does not mean that they restore boundaries with the same quality. The final sigmoid also limits the range of output values, so for reconstruction problems that need unnormalized voltages or the whole range of real numbers, the output function and the representation of the target have to be reviewed too.

We have now decided how to make the encoder and how to reconstruct. What the deep representation of a reconstruction model should mean, however, can be another research topic.

## Turning the latent representation into a random variable

In an ordinary AutoEncoder, one input is transformed into a deterministic latent representation. This is reasonable for denoising research, whose goal is an output that corresponds to the original. But what if we want to move between latent representations and make new samples? Reconstructing two inputs well does not mean that any representation between them can be turned into a meaningful image.

A VAE (Variational AutoEncoder) predicts the parameters of a distribution rather than a single point for each input. If the latent representations obtained from several images are far apart, for example, the reconstruction loss of an ordinary AutoEncoder alone does not tell us what image the midpoint of two representations will be restored to. The reason for constraining the latent distribution is that we want to learn a space in which meaningful outputs can be obtained from unobserved latent variables too. During training, it is usual to apply not only the reconstruction error but also a KL term that brings the latent distribution closer to a reference distribution. The weights of the reconstruction error and the distribution constraint are for the research to decide. This is why what the VAE in zae-engine returns is not just the final reconstruction but also includes the mean and log variance. The Trainer can use those values to compose the objective function.

If we use the process of drawing samples directly from a distribution as it is, the question arises of how to form the differentiation path for learning the mean and variance. A VAE uses a random value $\epsilon$ from a standard normal distribution and combines the mean $\mu$ and log variance $\log\sigma^2$ as follows.

$$
z=\mu+\exp(\tfrac12\log\sigma^2)\odot\epsilon
$$

Randomness is held in epsilon; it is multiplied by the computed standard deviation and the mean is added, so the gradient can flow from the loss on z to the networks that predicted the mean and variance. If one dimension of the latent variable has mean 2 and standard deviation 0.5, and epsilon is −1, for example, z is 1.5. We can see how the result changes with the mean or the variance even for the same epsilon. These numbers are an example to explain the principle.

Here we can use the AutoEncoder from above. Say the last encoder features [2,64,2,2] are flattened into 256 values per sample, and `fc_mu` and `fc_logvar` each make 5-dimensional parameters. The sample z also has 5 dimensions, but the earlier decoder needs the spatial structure 64×2×2. So `fc_z` maps it back to 256 values, which are rearranged into that spatial form. After that, it goes through the existing bottleneck, upsampling and decoder. There is no need to redefine every stage of the encoder and decoder just to change how the latent representation is computed.

![A VAE that adds the product of standard deviation and noise to the mean and restores the spatial form through fc_z](/diagrams/zae-engine/latent.svg)

**[Figure 3]** — In a VAE without a condition, the 5-dimensional sample is mapped to 256 values and rearranged into 64 × 2 × 2. Reading from top to bottom shows where the two mappings and the noise make one sample.

If there is separate information to be reflected in generation, such as the class of a waveform or the type of an image, how should it be passed? Say we want results with different characteristics when Class 0 and Class 1 are specified with the same latent dimensions. This implementation has no separate CVAE class; specifying `condition_dim` in the VAE constructor puts it in conditional mode. The condition c is appended to the flattened features before the mean and log variance are made, and the same condition is appended before z is mapped to the decoder input. Unlike using the condition only in the encoder, it is passed explicitly to the decoder too.

In an earlier experiment that ran a model without a condition and one with a condition dimension of 3, the mean and log variance were [2,5] in both. The fc_z input of the conditional model was [2,8], and the final output was [2,2,32,32] for both. If a condition dimension is specified but the input c is missing or its size is not 3, an error occurs in the forward. And if the size of the flattened features differs from the encoder output size specified at creation, the input dimension expected by the linear layer does not match either.

Being able to pass a condition does not mean that samples of the desired kind are generated. We have to check whether the objective function and the data actually lead the condition to be used. In particular, if skips are on, intermediate features of the input bypass the probabilistic latent space and reach the decoder, so a model whose main purpose is better reconstruction and one whose main purpose is generating from z alone may be composed differently from the start.

As we have seen, even when the purposes of reconstruction and generation differ, much of the encoder and decoder can be shared. Could this structure also be used, then, to develop a model that restores the ECG of the first article instead of 32×32 images? How to make features at several resolutions and connect them at equal resolutions is already defined. Image convolutions and pooling differ on a time axis, but whether we also need to rewrite the computation that takes features out and connects them in reverse order is a separate question.

[AutoEncoder and VAE implementation](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/builds/autoencoder.py) / [UNetBlock](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/unet_block.py) / [Experiment materials](https://github.com/zae-park/zae-park.github.io/tree/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series)
