---
title: "CT: Imaging Basics"
lang: en
translation_key: CT-imaging-basic
date: 2023-01-02 22:47:09
tags: [CT, Radon transform, Fourier transform, sinogram, parallel beam, fan beam, cone beam]
categories: CT
summary: "How a sinogram, the X-ray attenuation collected from many angles, relates to the Radon transform, and how back-projection and filtered back-projection turn it into a CT image."
mathjax: true
---

### Contents
- [Computed Tomography](#computed-tomography)
  - [Radon Transform](#radon-transform)
  - [Back-projection](#back-projection)

The first research of my life was a Metal Artifact Reduction project, done as an undergraduate researcher with a dental CT manufacturer (G**). It was very hard, but it was a good experience: I worked alongside senior students and contributed to an actual product. So I want to write it up as well as I can.

First, this post covers how CT images are acquired, as far as I can remember.

---

## Computed Tomography

CT is a technique that takes X-ray images from many angles.<br>
But an X-ray is a transmission image. What do we have to do with it to get a cross-section like a CT image?

Think of an X-ray image first (most people will picture a chest X-ray). Tissues such as fat and muscle look faint or transparent, while dense tissues such as bone look white. This is because an X-ray image shows the `attenuated energy` of the tissue, calculated as the `emitted energy` minus the `detected energy`.
$$
E_{attenuated} = E_{source} - E_{detector}
$$

CT measures this **attenuated energy** from every angle and plots it with rotation angle and attenuation as the axes, which gives a graph called a `sinogram`. In other words, a `sinogram` can be read as "how much attenuation is seen from each angle", and this is very similar to the Radon transform.

> It is like the elementary school math question that shows an oddly shaped tower of blocks and asks how many blocks you can see from each side.

![Sinogram of a phantom](/resource/ct_basic/sinogram.png)

### Radon Transform

The figure below is an example of the Radon transform. Put simply, it expresses "the line integral between one point and another". If we collect these line integrals along the rotation angle axis, we get a graph similar to the `sinogram` above.

![Radon transform](/resource/ct_basic/radon.png)

So the `sinogram` acquired by CT is the result of a Radon transform, that is, of line integrals, obtained physically. So what? Now all we have to do is turn the `sinogram` back into an image. The fun part is that this reconstruction uses integration once again. That feels quite natural if you remember that both the Fourier transform and its inverse use integration.<br>
Wait, isn't this just trigonometry all over again?

### Back-projection

The simplest way to reconstruct the image is to back-project the `attenuated energy` recorded in the `sinogram` at each rotation angle, just as it is. This is the same principle a keyboard uses to recognize which key was pressed. Below is an example of back-projection.

> Old keyboards used only two axes to recognize keys, so some key combinations failed when pressed together. You could use this to gain an edge in Pikachu Volleyball.

![Back-projection of a phantom](/resource/ct_basic/backprojection.png)

As the figure shows, back-projection is blurrier than you might expect. It would be nice to use a small rotation step and collect a lot of projection data, but X-rays are ionizing radiation, so we cannot use a large dose.<br>
To be honest, it has been so long that I no longer remember why naive back-projection gives a blurred image. Fortunately, I do remember that the 1D Fourier transform of the projection at some rotation angle in the `sinogram` gives the frequency characteristics along the same angle in Fourier space. (That may sound difficult, but looking up the Fourier slice theorem might help.)<br>
Once we are in the frequency domain, the first thing to try is filtering. Filtering the `sinogram` before back-projection is called filtered back-projection. The filtering is sometimes replaced with convolution, so it also seems to be called convolution back-projection. Below is a comparison of plain and filtered back-projection.

![FBP of a phantom](/resource/ct_basic/projection.png)

> Early CT used a `pencil-beam` design that pairs one source with one detector, and filtering was mostly done with a **Hann** or **Hamming** window. Later, the `fan-beam` design, with one source and many detectors, called for more complex filters in polar coordinates, and the modern `cone-beam` design needs filters in spherical coordinates.

![Comparison of beams](/resource/ct_basic/CT_beam.png)

---

This post covered the basics of how CT imaging works. The next posts cover two topics from the industry project in turn: metal artifact reduction and compressive (sparse) sensing.
