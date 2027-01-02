---
title: "CT: Metal Artifact Reduction"
lang: en
translation_key: CT-MAR
date: 2023-01-02 22:47:09
tags: [CT, MAR, U-net, deep learning, image reconstruction]
categories: CT
summary: "Why metal such as implants causes streak artifacts in dental CT, and how an industry project trained a deep learning model to reduce them."
mathjax: true
---

### Contents
- [Metal Artifact Reduction](#metal-artifact-reduction)
  - [Data](#data)
  - [Train Artifact](#train-artifact)

The previous post covered the basic principles of CT imaging. This one explains how imaging changes in dental CT when there is metal in the teeth, such as an implant, and how we carried out the project.

---

## Metal Artifact Reduction

CT shows, as an image, the energy that X-rays lose while passing through tissue in the body. Each tissue has a different attenuation coefficient, and the attenuation is not even linear in the density of the tissue.
If there is metal in the area being scanned, white and black stripes called **streak artifacts** appear around it and distort the image. With two or more metal objects, the streaks between them become more severe and distort not only the area around the metal but everything in between.
This is a problem for people who have metal implants in their bones after major surgery, for example, or who have had dental work such as implants or bridges.

![Distorted image](/resource/ct_mar/distorted_image.png)

**So how do streak artifacts form?**

The previous post, [CT: Imaging Basics](../CT-imaging-basic/), said that CT draws the `energy attenuated by tissue` as an image. This means that the white and black stripes of a streak artifact have very high or very low values.
When an X-ray meets an object on its path, it is transmitted, scattered or absorbed. If it meets metal, and most of it is absorbed and some is scattered, the detector on that path receives that much less energy. The scattered energy reaches other detectors nearby, which then receive more.
From the detector's point of view, the first case means that some object with a high HU on the path attenuated a lot of energy, so it draws a white stripe. The second case means that little energy was attenuated on the path, so it draws a black stripe.
> HU expresses the linear attenuation coefficient $\mu$ of a material relative to that of water.


### Data
![Distorted image and its artifact-free pair](/resource/ct_mar/dataset.png)

The goal of the project is to `reduce metal artifacts`. To solve this with supervised learning, each distorted image needs an artifact-free image to pair with it, as above.
But metal in the teeth cannot be taken out and put back, and even if it could, it would be impossible to get an image of exactly the same slice. So we decided to make the data ourselves, in the following order!

> - Get raw images: CT slices of healthy teeth without metal.
> - Add metal objects such as crowns and bridges to the tooth region of the raw image.
>   - For a crown, select one tooth and take its edge.
>   - For a bridge, select n adjacent teeth and take their edges.
>   - For an implant, select one tooth and fill it.
>   - For a filling, add a small piece, such as a rectangle or circle, inside the tooth region.
> - Set the HU of the added objects and generate a sinogram with the Radon transform.
>   - Note that the HU depends on the material used, such as resin or gold.
> - Reconstruct the sinogram into a distorted image with FBP.
>   - Be careful, because the dynamic range of the original image may not be preserved.

![GUI](/resource/ct_mar/data_gen_ui.png)

This process is not that complicated, but doing it for every image is too much work. In particular, a GUI is essential for adding the object you want to the tooth you want. Fortunately, MATLAB has a feature for building simple GUIs, so we used that. I think it was called GUIDE... The thought of having to build the GUI with MFC without it is a little horrifying.


### Train Artifact

Now we have pairs of metal images and distorted images. The next step is to train a neural network on this dataset, and there were two ways to do it.

- `input` Distorted image & `output` Artifact-free image
- `input` Distorted image & `output` Difference image

> Some papers call the second method residual learning.
> In the image below, the left is the distorted image and the right is the difference image, which is the metal image minus the distorted image.
> 
> ![Distorted image and difference image](/resource/ct_mar/residual.png)


Of the two, we chose the second based on experiments.
Looking back, I suspect the reason is this. Metal artifacts vary wildly with the number, size and HU of the metal objects. Inferring and removing them may have been harder and less stable than inferring just the raw image and the metal, which vary relatively little.


![Reconstructions by weight](/resource/ct_mar/test.png)

To choose the network weights to hand over to the partner company, we ran several ablation studies, as above. We adjusted CT image settings such as voxel size, resolution and dynamic range, and also varied the network's hyperparameters and seed to see how performance changed with weight initialization. Four sets of weights made the shortlist, and we selected the final one by applying them to real clinical data.
The right side of the figure shows some ROIs in detail from the images reconstructed with each set of weights. As I vaguely remember, W3 was chosen because artifacts in the sinus area, in the middle of the teeth, were not important.

---

This post covered the artifacts that appear when there is metal in the teeth and a deep learning project to reduce them. I left out the model and its exact parameters, because I no longer remember them and would not feel comfortable publishing them anyway. The next post covers compressive (sparse) sensing, which reconstructs CT images from a low dose.
