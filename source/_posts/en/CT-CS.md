---
title: "CT: Compressive Sensing"
lang: en
translation_key: CT-CS
date: 2023-01-15 19:45:10
tags: [CT, compressed sensing, compressive sensing, sparse sensing]
categories: CT
summary: "How much CT images degrade when fewer angles are scanned to lower the radiation dose, how well deep learning restores them, and where it breaks down once metal artifacts are added."
mathjax: true
---

### Contents
- [Compressed sensing](#compressed-sensing)
  - [Reconstruction](#reconstruction)
  - [MAR + CS](#mar--cs)

[The previous post](../../02/CT-MAR/) covered the artifacts that metal in the teeth causes in dental CT, and removing them with deep learning.
This post covers how the image changes when CT is taken with less radiation, and how we correct it.

---

## Compressed sensing

Most people get a CT scan after a serious accident or during a health checkup, and before the scan, the radiographer always asks or checks whether the patient has had a CT before.
This is because CT exposes the patient's body to radiation. For a patient who was recently scanned, the dose has to be adjusted so that the radiation accumulated in the body stays below a certain level.

Typical doses, by relative radiation level (RRL):

- **0:** ultrasound, MRI
- **< 1 mSv:** chest X-ray, general radiography, mammography
- **1–5 mSv:** intravenous urography (IVU), upper GI series (UGIS), low-dose chest CT (LDCT), head CT, cerebral CT angiography
- **5–10 mSv:** chest CT, abdominal CT, coronary CT
- **> 10 mSv:** three-phase dynamic abdominal CT

CT takes X-rays from many angles, so the dose is controlled through the rotation step $\Delta\theta$. Naturally, the rotation step and the amount of information acquired are inversely proportional, and the larger the step, the lower the image quality. The figure below compares image quality when raw images without metal are reconstructed with different rotation steps.
At the top, with a step of $5\degree$, the image is reconstructed from 72 projections of the sinogram. With $10\degree$, only 36 are used.

![Images at rotation steps of 5 and 10 degrees](/resource/ct_cs/CS.png)

### Reconstruction

![Sparse-view inputs and reconstructions](/resource/ct_cs/CS_recon.png)

As with MAR, we trained on pairs of a `distorted image` and a `difference image`. The reconstruction worked better than expected. My interpretation is that the task amounts to interpolating the missing parts of the sinogram from the parts acquired nearby, and that this was perhaps an easy problem for deep learning.

### MAR + CS

If CS was easier than expected, it is natural to think of combining it with the previous task, MAR. If the effects of MAR and CS on the image were independent of each other, there would be no problem at all. But even a simple guess says that metal artifacts would badly disrupt the interpolation of the sinogram. And indeed, the distortion was very severe, as shown below.

![Distortion with both metal and sparse views](/resource/ct_cs/CS_MAR.png)

Below are the images reconstructed with the same method as before.
With a rotation step of $5\degree$, the corrected image matches the reference image to some extent, while with $10\degree$, teeth merge together or change shape. Even to the naked eye, the distorted image in the latter case seems to have lost its original form so badly that it cannot be restored.

![Reconstructions with both metal and sparse views](/resource/ct_cs/CS_MAR_recon.png)

---

This is the last post on the CT project.
After this, I worked on cardiac MRI and studied compressed sensing, transfer learning and more. That work has been published in papers or proceedings, so I do not plan to post about it.
