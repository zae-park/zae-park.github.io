---
title: "zae-engine: Evaluating Time Series Events by Interval"
lang: en
translation_key: zae-engine-bijective-metrics
date: 2026-12-21 12:07:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 7
mathjax: true
summary: "Explaining the difference between per-time-point accuracy and event matching through interval representations and bidirectional matching."
---

We have seen the Trainer compare validation losses and an add-on save the improved model. Take the ECG segmentation model from the first article, though. Does the lowest validation loss mean the model that best estimates the heart rate? In time series research, how many time points were answered correctly and how correctly the actual waves or beats were detected can be different questions.

Suppose, for example, that a segmentation model predicts the QRS intervals of an ECG and that the heart rate is computed from the segmentation. How can accuracy alone distinguish a case in which one beat in the answer was predicted as two from a case in which the last part of that beat was missed? This article looks at why we take continuous intervals rather than time points as the unit of evaluation, and at how `BijectiveMetrix` in zae-engine matches predictions with answers.

## The same accuracy, different events

A segmentation result is an array of the class predicted at each time point of the signal. Recall the preprocessing example, in which one 2,500-point ECG was divided into six windows of 512 points. Original index 500 was number 500 in the first window and number 52 in the next, and the last window contained padding. To evaluate the events of the whole record, then, we first have to merge the predictions of overlapping sections, exclude the fake time points of the last window and restore the same coordinates as the original. If events are counted per window and added up, the same beat may be counted twice. This post-processing is not something `BijectiveMetrix` does automatically; it is for the researcher to define.

Once the indices of the two arrays are aligned this way, comparing each time point tells us how many of all the time points were correct, and the IoU per class lets us observe separately the errors that occur in each type of interval or in the background. For research that aims to find exactly when waves begin and end, such evaluation per time point is useful.

But when the segmented signal is used to compute the number of beats or to find how many times the same kind of wave appeared, the unit of interest changes. Particularly in data with a high proportion of the background class, accuracy can be high even if most events are missed. A metric that computes IoU separately for each class can be less affected by the background, but it does not count splitting one event of the same class into two as a separate detection error.

Concretely, assume an array of length 50. One true event is the half-open interval [10,40), 30 time points from number 10 to number 39. Model A predicted one short event, [10,32), and model B predicted the event split in two, [10,21) and [29,40). Say all the events are of the same type.

Both models detected 22 of the 30 true time points and also got the 20 background time points right, so accuracy is (22+20)/50=84%. The IoU per time point for the event class is also the same, 22/30. But if we want to count events, the results are entirely different: one for A and two for B. This is why we want to check the difference between the two predictions by interval. The following figure is a worked example showing this difference, not a performance measurement from running actual models.

![Missed sections shown in ochre in the answer, the short prediction and the split prediction](/diagrams/zae-engine/accuracy-en.svg)

**[Figure 1]** — The horizontal axis is the boundary between time points. The number of events differs depending on whether the 8 missed time points are at the end or in the middle.

## From an array of time points to intervals

In Figure 1, 8 time points are missed in both, but on one side they are at the boundary and on the other in the middle. To evaluate this difference, we first have to find the events in the array of time points and express each by its start and end. Instead of keeping the array as it is and comparing every time point, we view a continuous stretch of the same class as one run.

Consider a simple example with run length encoding. If the array is 0,0,1,1,1,0,2,2,0,0, the runs without the background are [2,4,1] and [6,7,2]. In this representation, the first two values are the start and end indices and the last is the class. Runs in the actual `RunLengthCodec` include the end index, so the length of [2,4] is 3. The figure above used a half-open representation that does not include the end boundary, so mixing the two can lead to wrong evaluation of events of length 1 or of adjacent intervals.

But is it enough to turn only purely continuous stretches into runs? If a single time point within one QRS interval was wrongly predicted as background, there are two continuous intervals even though one beat was in fact found. Merging this gap allows for small breaks. If two events really did occur with a short gap between them, on the other hand, merging treats the two as one.

BijectiveMetrix at the fixed version uses a codec set with background 0, `merge_closed=True` and `tol_merge=5`. Intervals can be merged if the background between them is 5 points or shorter, and in this version nearby intervals are merged even if they are of different non-background classes, leaving the smaller class value. The gap between [2,4,1] and [6,7,2], for example, is one point, so the two pure runs obtained above are merged into [2,7,1] in this actual preprocessing. After that, `filtered` keeps only the runs whose length is at least th_run_length. The default is 2 points.

Even once runs have been made from the prediction array, then, the number and type of events to be evaluated depend on which policy was used. In a 250 Hz ECG, a gap of 5 points corresponds to 20 ms, but this differs at other sampling rates. Whether this setting is appropriate also depends on whether we really want to merge nearby QRS intervals, or whether events of different types, such as P waves and QRS, always have to be distinguished. The run extraction policy should therefore be stated in an evaluation report. The matching process below compares not the original arrays but the runs extracted and refined in this way.

## Similarity of intervals and candidates for matching

For each predicted run, when do we judge that it has found some true run? We can first think of simply matching events whose start points are close. This may be valid for research that compares only the positions at which beats are detected, but if we evaluate the segmented intervals themselves, differences in length have to be considered too. There is no reason to accept as a complete match a prediction whose start is the same but whose end is far off.

Object detection in images has a similar problem. A common way to express the relation between a predicted bounding box and the true box is IoU (Intersection over Union). For time series intervals, too, we can compare by dividing the length of the intersection of the prediction and the answer by the length of their union. For the half-open intervals A=[10,20) and B=[12,22), for example, 8 points overlap and the union has length 12, so IoU is 2/3. If the prediction becomes too long, the union grows too, so the score falls.

But if the intervals do not overlap, IoU is 0 whether they are 1 point or 100 points apart. The usual GIoU (Generalized IoU), which reflects this difference too, uses C, the smallest enclosing interval that contains both. Writing the union as $U=A\cup B$, it is as follows.

$$
\operatorname{GIoU}(A,B)=\frac{|A\cap B|}{|U|}-\frac{|C\setminus U|}{|C|}
$$

If the two intervals overlap, the enclosing interval is filled by the union, so the second term is 0. For A=[0,2) and B=[5,7), which do not overlap, there is an empty gap of 3 within an enclosing range of length 7, so the standard GIoU is −3/7. The figure below explains this mathematical definition; it is not the value given by the library at the fixed version.

![The intersection of two overlapping intervals and the empty space between two separate intervals](/diagrams/zae-engine/giou-en.svg)

**[Figure 2]** — Ochre is the intersection at the top and the empty space within the enclosing interval C at the bottom. The score is reduced by the proportion of C that is empty.

Do we have to compute this similarity for every predicted run and every true run in the actual matching, then? If events appear in time order, we can also take as the candidate for each prediction the true run whose start point is nearest. This has the advantage of limiting the candidates, but if the first candidate fails the similarity condition, it does not mean that the others all fail too. For the prediction [15,25) and the answers [14,16) and [17,26), for example, the distances between start points are 1 and 2. But the standard IoU is 1/11 for the first candidate and 8/11 for the second, which overlaps far more.

In each direction, BijectiveMetrix uses `arg_nearest` to find the one candidate with the nearest start point, and keeps the pair only if the result of `giou` in the code is greater than 0.5. It does not compare the scores of all candidates, nor does it directly check whether the classes are the same when choosing a candidate. Matching is based on position so that errors in which the position corresponds but the type is wrong can also be observed later in the confusion matrix.

There is something to note here. The standard GIoU explained in Figure 2 and the `giou` function at the fixed version are not computed in the same way. The function obtains the enclosing length as end−start, computes the intersection as the smaller of the absolute differences of the two crossing boundaries, and applies the penalty using the length of the first interval. When one interval contains the other, then, the score can change with the order of the inputs.

If we put the two boundary pairs (10,20) and (12,16) directly into the function's arithmetic, for example, the enclosing length is 10 and the minimum difference of crossing boundaries is 6. In the direction where the first interval has length 10 the result is about 0.6, and if the order is swapped so that the first interval has length 4, it is about 0. The standard GIoU should be 0.4 in both directions. This is an example computed by hand from the formula in the source, not a value measured by running it. The threshold in this version must therefore not be interpreted as having the same meaning as a standard GIoU of 0.5. In addition, the end index of a run is inclusive, but `run_pairing` passes the boundary pairs without adding 1 to the end. The number of time points defined earlier therefore has to be distinguished from the boundary length computed by this function.

This difference affects actual matching results too. In the [one_way case of the earlier CPU experiment](https://github.com/zae-park/zae-park.github.io/blob/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series/data/07-matching.json), the prediction [90,149] and the answer [112,149] were each other's nearest candidates, but the score computed from prediction to answer was about 0.6271 and in the opposite direction about 0.2542. It exceeds 0.5 in the first direction but does not pass in the other. The bidirectional intersection we look at below takes as input the relations that remain after this candidate selection and similarity check.

## The intersection of matches in both directions

Say each predicted run chooses its nearest answer. Each predicted event then gets a candidate, but several predictions may be connected to one true event. Think again of model B, which predicted one wave as two. If both predicted events are judged to match the same true event, we may count two correct detections even though there is actually one true event.

In the opposite direction, we can also choose a nearby predicted event for each true event. In this case, it is hard to discover the problem when one long predicted event spans two true events. With only one direction, then, the result can differ depending on which side's duplicates we want to limit.

So we can make the candidate relations in both directions and keep only the pairs that exist in both. The method itself is simple. We express both results in the same order, by the indices of the prediction and the answer, and take the intersection. The following figure and formulas show this process by assuming the relations that remain after candidate selection and the similarity check. They do not mean that runs at particular positions passed the threshold in the actual code.

Consider a situation in which the predicted intervals P1 and P2 both choose the answer G1 as their candidate, and G1 chooses only P1. Say P3 and G2 choose each other. Normalizing the matches in each direction to the order of predicted index and answer index gives the following.

$$
F=\{(P_1,G_1),(P_2,G_1),(P_3,G_2)\}
$$

$$
R=\{(P_1,G_1),(P_3,G_2)\}
$$

$$
M=F\cap R=\{(P_1,G_1),(P_3,G_2)\}
$$

P2 satisfies the candidate condition in the forward direction but is excluded because it is not chosen in the reverse direction. This is a conceptual example for comparing the sets in each direction. Requiring agreement in both directions limits situations in which several predictions are matched redundantly to one answer, but it does not guarantee a globally optimal matching.

![A graph of candidates by direction in which only the edge from P2 to G1 drops out of the intersection](/diagrams/zae-engine/matching-en.svg)

**[Figure 3]** — P2 remains only in the forward direction. This graph is an example that assumes candidate relations, and horizontal position is not time.

That a prediction chosen in only one direction, like P2 in Figure 3, is left out of the final matches means that the same answer is kept from being counted as detected twice. The actual `run_pairing` stores four values: the index of the predicted run, the index of the true run, the predicted class and the true class. After making the forward and reverse pairs in the same order, it gathers the rows included in both lists to compose the final pairs. If there are no candidates, it returns an empty tensor of shape [0,4].

When the candidates in the two directions do not agree, it does not go back to look at other alternatives. If P1 and P2 chose the same G1, for example, and G1 chooses P1, P2 is removed. Even if there is a G2 that could match P2, this algorithm does not search the remaining candidates again. This is why it has to be distinguished from a global one-to-one assignment, which scores every pair and maximizes the total similarity. The former criterion lets us observe pairs that clearly chose each other, while the latter can find more matches or raise the total score. Which policy is appropriate depends on which errors we want to allow in evaluation.

## Classifying matched events and overall detection

Having obtained the final matches, let's think again about what we want to evaluate. Wanting a model that can detect every actual event and wanting one that classifies the detected events well are different goals. If there are ten true events, for example, and a model finds only the two that are easy to detect and gets both types right, its classification accuracy on matched events is 100%, yet it has missed 80% of the actual events.

Conversely, if we obtained outputs that match the positions of all events but predicted every class wrongly, the result looks different to detection research and to classification research. So we can apply a position criterion when making pairs and compare classes afterward. `bijective_confusion` at the fixed version reads the two class values of each final row and adds one to a matrix whose rows are true classes and whose columns are predicted classes. An event of length 5 and one of length 50 are each treated as one match.

The confusion matrices for the other two directions do not tally the bidirectional pairs as they are; for each direction, they find the most frequent class in the refined array of time points on the other side over the range of each run, and tally that. If a predicted event has 6 points, for example, and at that position the true array has two points of Class 1 and four of the background Class 0, it is recorded as one predicted event that corresponds to true background. Since this is a matrix based on a majority vote within the interval, it need not agree with the number of bidirectional pairs defined earlier. The three matrices thus represent different points of view on evaluation. Representing parts without events as the background Class 0 also matters when analyzing the matrices. Now let's look at which denominators should be used for the number of matched events and for the overall detection result.

To look also at missed or duplicated events that do not appear in the bidirectional matching matrix, we can use the total number of runs separately. The evaluation of the same model changes with the denominator used.

Let P be the number of predicted events, G the number of true events, m the number of matches and k the number whose class is also correct. The metrics that can be computed separately are as follows.

$$
\mathrm{Coverage}=\frac{m}{G}
$$

$$
F_{1,\mathrm{detect}}=\frac{2m}{P+G}
$$

$$
\mathrm{Accuracy}_{\mathrm{matched}}=\frac{k}{m}
$$

If exactly one of two true events was detected correctly, P=1, G=2 and m=k=1. Accuracy within matches is 100%, but coverage of the answers is 50% and detection F1 is about 66.7%. This detection F1 is computed directly from the number of matched events. Its denominator differs from that of `bijective_f1` in the library. Here, a metric is not defined if its denominator is 0. If there are no matches at all, for example, accuracy within matches is not reported.

![Comparing three denominators when only one of two true events was found](/diagrams/zae-engine/detection-en.svg)

**[Figure 4]** — Looking only at the one matched pair, classification is accurate. Including the missed answer, detection F1 is 2/3.

If we look only at the pairs in Figure 4 whose class is also correct, the predictions may seem almost perfect. But with all the true events as the denominator, we can see that only some of the events that had to be found were detected. Only when the three metrics above are viewed together can we interpret whether errors occur at the detection stage or in classification after detection.

This difference is also confirmed in the [earlier CPU experiment of 14 cases](https://github.com/zae-park/zae-park.github.io/blob/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series/data/07-metrics.csv), which is not actual ECG performance but a set of artificially made interval errors. `miss` has the same P=1, G=2, m=k=1 as Figure 4. In `split`, there were 3 predictions and 2 answers, but only 1 interval matched in both directions. In both cases, the types of the matched intervals were all correct, but detection F1 was about 0.667 and 0.4 respectively. Accuracy per time point was about 98.5% for split and about 91.7% for miss. The order of event detection F1 is the opposite.

In the actual implementation, `bijective_f1` is computed from the part of the final confusion matrix without the background, and `bijective_acc` likewise divides the diagonal sum, without the background row and column, by the sum of that part. A small epsilon is added to the denominator. What the implementation does for accuracy when there are no pairs at all therefore has to be distinguished from the policy above of reporting classification accuracy as undefined. If we want the detection F1 over all events, we have to observe the matching results and the total numbers of runs in both directions separately.

Thinking again about the two models at the beginning, we can see that different research purposes need different information. To find the exact boundaries of waves, we look at segmentation metrics per time point; to estimate the number of beats, we compare how many events were missed or duplicated; and to classify detected beats, we look at the patterns of misclassification per class within those matches. Raising one particular metric does not make a model suitable for every purpose.

In the end, we return to the meaning of the labels, which had to be decided from the first article. If research on estimating the heart rate trained only to reduce segmentation error per time point and saved the model by that loss, we cannot know whether it correctly predicted the number of events, which was the final goal. How predictions are merged in the coordinates of the original record, which intervals are seen as one event, and by what criterion events with matching positions are classified all have to be composed for the same research purpose. The reason for reusing many parts with zae-engine, from data processing to training, is also to concentrate on observing such experimental conditions and the performance of models.

[BijectiveMetrix implementation](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/metrics/bijective.py) / [GIoU function implementation](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/metrics/iou.py) / [Run Length Encoding](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/operation/run_length.py)
