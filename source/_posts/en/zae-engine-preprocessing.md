---
title: "zae-engine: A Preprocessing Pipeline for Research Data"
lang: en
translation_key: zae-engine-preprocessing
date: 2026-12-21 12:01:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
project_url: https://github.com/zae-park/zae-engine
project_service_url: https://zae-park.github.io/zae-engine/
project_service_label: Documentation
project_description: A PyTorch framework for assembling research models and training pipelines
series: Research Framework
series_order: 1
mathjax: true
summary: "Separating original data from experiment-specific preprocessing, and building batches that keep signals and labels aligned."
---

A single ECG dataset can support many kinds of research, such as beat detection and classification, segmentation and denoising. Even with the same data, the form of the input given to the model and of the labels differs considerably depending on the purpose of the research.

In beat classification, for example, we can extract a signal of fixed length around each detected beat and pair it with the class of that beat. For research on detection itself, the positions of beats can be given as the answer. Segmentation, by contrast, needs a mask or class mask for every time point of the signal. When the signal is cut or its time axis is transformed, the labels need corresponding processing.

In reconstruction, and denoising in particular, the input and target are built, where possible, by artificially adding noise to a clean signal with real acquisition conditions in mind. Baseline wander and power line noise have different characteristics, so which noise to add and how much also become experimental conditions. Research that gives the noise level to the model as a condition, or uses SNR as an evaluation metric, is possible too.

But do we have to reimplement reading the original data, preprocessing it and building a Dataset for every study? The data representation each study needs is different, but there is a great deal in common in reading files and in filtering or normalizing signals. If common operations can be shared and only the combination each study needs has to be defined, we not only save implementation time but also find it easier to compare preprocessing conditions between experiments. zae-engine, a PyTorch-based research framework, starts from this problem. The idea is to keep which files are read the same, and to separate one by one what has to change in order to test different hypotheses with the same data.

## What a sample is, and the conditions of an experiment

How much is it good to share, then? First we need to decide what one sample returned by the Dataset means. Having one file on disk does not mean that the model has to take one file as input. Say the record of patient A has 10 beats and that of patient B has 100. If one sample is made per beat, B's data appears ten times as often. Assuming that there is one record per patient and that each record is read once per epoch, a record-level Dataset picks each patient once and can then make several windows from each. If all windows are flattened and a single mean loss is computed, however, the patient with more windows can still have the greater influence. Whether we want to give patients equal weight or individual beats equal weight changes not only the sampling but also how the loss is aggregated.

Let's compare, a little more concretely, three studies that take ECG of the same length 512 as input. A classifier can take a signal of shape [1,512] and one integer class, and output scores for several classes. A segmentation model outputs a score for every time point, so if cross entropy is used for multi-class segmentation, the answer is an integer class array of length 512. With a binary mask and a different loss, the dtype or axes of the answer may differ too. The input of a reconstruction model may also be [1,512], but the answer is not an integer array of categories; it is the continuous voltage of the clean signal. It is even possible to corrupt the same signal with two kinds of noise and use both inputs in training at once.

Of these, reading the signal from a file and interpreting its units can be done in the same way in any study. Whether to cut around beats or at regular intervals, and when to add noise, belong to the hypothesis the study wants to compare. If this is put in the code that reads the originals, a new Dataset has to be made just to change one small experimental condition. Conversely, performing every transform inside the training loop means that data preparation and model updates are handled in the same place.

zae-engine represents a sample returned by the Dataset as a dictionary, and `CollateBase` runs the registered processing functions on each sample before composing the batch. In other words, how originals are read and how the representation for training is made are separate units of change. What branches in Figure 1 is not three independent pipelines that read files, but the process of making the input and answer each task needs from a record already read.

![Paths that branch from one ECG sample into classification, segmentation and reconstruction](/diagrams/zae-engine/branches-en.svg)

**[Figure 1]** — From the same record, one class, a label per time point and a reconstruction target are each composed.

## The boundary between original records and samples for experiments

Writing all the processing inside the Dataset is not inconvenient if we think of a single project. We can filter right after reading the file, cut to the desired length and return the result. But once that code is copied into two projects, not only the file format but also the logic that converts voltage units or handles missing values has to be maintained in two places. Even if only one of them is changed, the tensor sizes of the two models can stay the same, so the duplication may actually hide errors in the experiment.

If one Dataset takes an argument such as `task="classification"` and branches on it, the reading code can be shared. But every time the kind or strength of noise changes in a reconstruction experiment, or the overlap length changes in a segmentation experiment, the Dataset gains more branches. Letting function arguments choose the combination is fine, but the same problem returns once the same filter and normalization start to appear in every branch.

Another way is to chain functions that take and change one input tensor, like ordinary Transforms. This is enough for filtering, but a problem arises the moment windows are cut. If the input and the answer are passed to separate Transforms, the two functions have to share the randomly chosen start point. If the start points differ by even one position, the model receives answers for a different time. We would need code that injects the same random numbers into both transforms or passes the position separately.

So the unit of processing is the sample dictionary rather than a single tensor. Consider the sample `{"x": signal, "y": labels, "fn": record_id}`. A filter can change only x and pass y and fn along. Operations that change time coordinates, such as Crop or Chunk, by contrast, have to apply the same positions to x and y. For reconstruction, we can also take an existing clean signal as y and make x by adding noise to it. This last example is processing that a researcher can compose; it does not mean that the library provides every noise generator by default.

What is made common here is not the preprocessing result of every study but **the way preprocessing functions take the same sample, change it and hand it to the next function**. Just as the interpolation used for signals cannot be applied as is to categorical labels, which fields and which relations each function preserves has to be decided by whoever implements the operation. The real ECG example below shows how this difference appears when the time axis is divided.

## Composing windows from a real ECG

The ECG used as the example is a 10-second signal of lead II, recorded at a sampling rate of 250 Hz. Only one lead is used, so there are 2,500 measurements along the time axis, with a label for each time point. Let's assume that we do segmentation with this record, and first decide the representation of the signal the model will receive.

This experiment first applied a 1–40 Hz band-pass filter. Besides the waveform, the original may contain a slowly changing baseline and high-frequency components. The preprocessing was chosen so that the characteristics of the waves the segmentation model cares about stand out. The first axis was removed from the filter output [1,2500], and the whole record was normalized to between 0 and 1. What changed here is the amplitude; the order and number of time points are the same. A filter can, however, deform the waveform itself, so this frequency range is not always appropriate. In reconstruction research, filtering out beforehand the very noise we want to remove could change the difficulty of the study itself.

Next we have to decide whether to give the model all 10 seconds at once or to divide them into shorter segments. If every record had the same length, the former would be an option, but if lengths vary, additional rules are needed to make a batch. With window inputs, long records can also be processed at a fixed size, and several predictions can be obtained from one record.

If independent windows are cut, however, a beat that falls on the end of a window has only part of its surrounding context. If there is one wave from index 490 to 530, for example, cutting 512 points at a time without overlap leaves no window that contains the whole wave. If the windows overlap by 64 points, the second window starts at index 448 and can observe this wave in full. The overlap length should, of course, be set with the range of context the model actually needs in mind.

In this record, 512 points are 2.048 seconds and the 64-point overlap is 0.256 seconds. The stride is 512−64=448 points, and the start points are 0, 448, 896, 1344, 1792 and 2240. Only 260 actual measurements remain for the last window, so the final value is repeated to fill 252 points. So far this concerns the input signal. To train segmentation, y has to be cut with the same start points and lengths, and the positions that contain padding have to be distinguishable too.

zae-engine has `Chunk`, which cuts only the signal, and `UnifiedChunker`, which processes x and y together. Passing the value 512 to both functions does not mean that they make the same sample representation. The results confirmed in the earlier experiment are as follows.

| Processing | Signal | Label |
|---|---|---|
| Original | 2500 | 2500 |
| Chunk(512) | [4,512] | [2500] |
| UnifiedChunker(512,64) | [6,512] | [6,512] |

Chunk in the table takes a 2-D signal, drops the remaining 452 points at the end and rearranges the rest into length 512. y is unchanged, so this cannot be passed directly to segmentation training. In the 1-D input path, UnifiedChunker applies the same division rule to x and y. In the actual experiment, the signals and labels of the six windows were checked against the original indices. This example uses a single-lead signal and answers per time point; how y is handled for 2-D inputs has to be checked separately.

![Ten seconds of the original lead II, the filter output, the normalized signal, the labels and six windows](/diagrams/zae-engine/ecg-en.svg)

**[Figure 2]** — Dotted lines are the start points of windows. The numbers below are sample indices, and the last window is shown only up to the 260 measured points.

The overlap is also why the distance between dotted lines in Figure 2 is 448 and not the window length 512. Original index 500 is the 500th index of the first window and at the same time the 52nd index of the second. If applying the same model to the two windows gives different results at this time point, we have to decide which value to use as the final prediction. Post-processing such as using the result of the window in which the point is nearer the center, or averaging the scores over the overlap, can be defined separately. We should not assume that the chunker has already handled this.

A similar problem arises in the last window. Local index 259 corresponds to original index 2499, but after 260 there is no observed signal. If data made only to equalize sizes is evaluated as if it were the real answer, the last 252 points affect the result. This is why the start point and valid length are managed together when the input is cut, and why there is a separate policy for excluding points from the loss or evaluation.

Overlap also affects how the data is split. If one of the two windows containing index 500 goes to training and the other to validation, the same observation is included in both. To evaluate generalization across patients, we have to split patients or records first and then create windows within each set. Even if all the windows made this way have the same shape, the experiment is entirely different depending on the criterion used for the split.

## The contract between processing functions and batches

So far we have looked at turning one record into several windows. Now let's return to the situation in which a DataLoader has picked two records. An ordinary collate function stacks these two samples along the batch axis. The collate in zae-engine first runs the functions registered for each sample in order. So if the Dataset returned originals, each original goes through the filtering, normalization and windowing decided earlier before entering the batch.

```python
from zae_engine.data.collate.core import CollateBase
from zae_engine.data.collate.modules import UnifiedChunker

collate = CollateBase(x_key=["x"], y_key=["y"], aux_key=["fn"])
# Register filter and scale beforehand to suit the experiment.
collate.add_fn("window", UnifiedChunker(512, 64))
```

Functions registered with `add_fn` have names and an order. Internally an OrderedDict is used; on each call the original batch is copied, and every function is run on each sample in the order of registration. The dictionary made by the first function thus becomes the input of the second. To reuse this combination in another experiment, we have to be able to tell what state the fields required by the next function are in.

Normalizing over the whole record and normalizing per window, for example, differ only in the order of two functions, but the results differ. Say the whole record has a minimum of 0 and a maximum of 10, and the values of a certain window run from 2 to 4. If we normalize over the whole and then cut, that window holds values from 0.2 to 0.4. If we cut first and normalize each window, the values of the same window spread from 0 to 1. The latter can equalize the amplitude range of each window but loses the relative amplitude compared with other windows. Filtering, too, may be given different information about neighboring time points depending on window boundaries, so using the same functions alone does not make it the same preprocessing.

`set_batch` and `io_check` can compare the dictionary type, existing keys, and the type and dtype of values of a representative sample. By default only functions not yet checked are selected, and with `check_all=True` all of them are run. This check is useful, but it does not guarantee the lengths of the signal and labels or that their coordinates match. If both have length 512 and only the label is shifted by one position, for example, the check may not find it. This is why each window was checked against the original indices in the real ECG experiment above.

When all processing is done, `accumulate` checks that the configured input, answer and auxiliary keys are present. The fields for x are stacked with `torch.stack`; y is stacked too, but with `squeeze()` applied. The remaining fields, such as file names, are collected in a list. In particular, if the batch size of y is 1, the axis of length 1 may be removed as well, so training code must not assume that it always receives the same number of axes. The sizes of x have to match for stacking. If the number of windows differs between records, additional padding or a separate sampling policy is needed.

In an earlier experiment in which the same ECG record was put in as two samples, x and y were [2,6,512], and the auxiliary field aux held the lead names ["II", "II"]. If fn is specified as in the code example, file names can be collected as the auxiliary field. In this version, however, UnifiedChunker turns fn into a list if a 1-D input has a string fn. A separate file ID is not created automatically for each window, so the start point of each window has to be managed separately. The first axis is the record, the second the window and the last the time. Figure 3 shows that this distinction is kept when three records are picked.

![An example that stacks signals and labels from three samples and collects file names in a list](/diagrams/zae-engine/batch-en.svg)

**[Figure 3]** — An example that assumes three samples. The six windows of each record stay together as one group within the batch.

If the model takes window inputs of shape [B,C,L], the windows of the two records can be merged here into [12,1,512] and passed on. The answers are matched to [12,512], but after inference we have to be able to recover which window of which record each one is. If the information that links back to the original is thrown away for the convenience of feeding windows to the model, it becomes hard to find where errors occurred when it is time to analyze the model's performance.

Returning to the problem at the beginning, a classification experiment can choose a function that makes one label, a segmentation experiment a function that applies the same window boundaries to x and y, and a reconstruction experiment a function that makes a clean target and a noisy input. Without duplicating file reading or the common filters already written for every experiment, the conditions a researcher actually wants to compare, such as the filter band, window length and random seed, can be checked in each pipeline.

We can now compose the input and answer an experiment needs from the same original. But what if we want to keep using the length-512 signal prepared this way and replace only the convolution block of the model, or build a deeper model for comparison? Just as we separated reading files from experiment-specific transforms in the data, we can think of separating, in the model, the computation new research needs from the assembly that is repeated every time.

[Preprocessing implementation](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/data/collate/core.py) / [Processing modules](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/data/collate/modules.py) / [Experiment materials](https://github.com/zae-park/zae-park.github.io/tree/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series) / [ECG source: LUDB](https://doi.org/10.13026/qweb-sr17)
