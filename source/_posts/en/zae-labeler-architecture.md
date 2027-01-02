---
title: "Making Data Labeling Homework Easier"
lang: en
translation_key: zae-labeler-architecture
date: 2026-12-20 12:01:00
tags: [zae-labeler, Data Annotation, AI Research]
categories: AI Research
project: zae-labeler
project_url: https://github.com/zae-park/zae-labeler
project_service_url: https://zae-labeler.web.app
project_service_label: Open web app
project_description: A general-purpose tool for viewing and labeling many types of data
series: Dataset Annotation
series_order: 1
mathjax: true
summary: "How to look through many kinds of data in one tool and make labels for each task."
---

## Labeling work that changes with the data

While doing AI research, I came to work with many forms of data and labels. Classifying images needs photos and classes, and finding where objects are needs coordinates even for the same photos. In time series signals, I sometimes had to mark particular time points or intervals. In this way, not only the form of the data but also how the answer is recorded varies with the purpose of the work.

The problem was that every new project had to begin with implementing a viewer to check the data and labeling features. When this preparation was repeated even for small PoCs, it was hard to become absorbed in the work I had set out to do, and I felt that it indirectly affected the quality of the labels too. I also wanted to keep using the Flutter I had studied for about three months while trying out various design approaches myself. From these experiences, I began to build zae-labeler.

But checking the contents of data does not necessarily mean that a model has to be trained. We may want to look through several photos and sort them by hand, mark particular expressions in sentences, or check whether labels already made agree with the originals. For some work a viewer alone is enough; for other work, an editor that specifies coordinates or regions is needed on top of class selection. If such work could be done in one environment without separate tools, wouldn't its range of use become much wider?

So I set out to build zae-labeler as a data viewer and labeling tool in which various data can be opened and examined in the browser, labels of the needed form can be made and modified, and the results can be managed. AI research was what led me to develop this service, but there is no need to limit the purpose of using the data to research or model training.

Keeping the relation between originals and labels is important too. If an image is resized and the existing pixel coordinates are applied as they are, for example, the marked positions can shift. If reviewed labels are not distinguished from those not yet reviewed, it is also hard to judge which results should be exported. Version and quality management of originals and labels are requirements that arise from such work; this does not mean that the current app supports every version management feature.

How much, then, can be made into a common tool? Let's look first at the forms of labels. Classification and object detection can both use cat photos, but the answers that have to be passed to the model differ. The process of opening and displaying the same original should be shared, while what the user leaves as the answer needs to be separated by task. The examples that follow look at this difference around a single photo.

## Single-label and multi-label classification

Even with the same cat photo, the answer depends on what is to be learned. The figures below show the difference with a 160×160 synthetic image. Only the key fields of the labels are shown.

If we classify cat photos by breed, we choose one breed per photo. To learn the kinds of objects that appear in a photo, on the other hand, we have to be able to choose a cat and a sofa at once. If the set of classes in single-label classification is C, the answer is one of them, while multi-label classification expresses the presence of each class independently.

$$
y_{\mathrm{single}}\in C,\qquad
\mathbf y_{\mathrm{multi}}\in\{0,1\}^{|C|}
$$

If the class order is Cat, Dog, Sofa, the multi-label answer for a photo showing Cat and Sofa is (1,0,1). Single-label classification can generally use softmax and categorical cross entropy, and multi-label classification a sigmoid and binary cross entropy per class. This is an example of model training, not a statement that the app trains models. The actual label models store a string and a set of strings respectively. Even if the same class is chosen twice, only one remains in the set. An empty set, however, is not judged to be a completed label in the current model. Projects that have to distinguish negative samples with no objects from items not yet worked on need to take this into account.

![Single-label classification: one class](/diagrams/zae-labeler/task-single.svg)

**[Figure 1] Single-label classification** — One answer, Cat, is given to the whole photo.

```json
{"label":"Cat"}
```

![Multi-label classification: several classes](/diagrams/zae-labeler/task-multi.svg)

**[Figure 2] Multi-label classification** — Cat and Sofa are recorded together for the same photo.

```json
{"labels":["Cat","Sofa"]}
```

These two JSON snippets are examples of separate tasks that follow the actual internal payload contract.

For the question of whether a cat appears, for example, a single Cat is enough whether the image has one cat or three. But if we have to count individuals or find where each one is, that answer alone cannot make training data. Multi-label classification too only expresses the presence of several classes and does not store the number of objects. We therefore have to decide first not only how finely to divide the classes but also what output the model has to produce. The same way of choosing classes is useful not only for images but also when classifying a whole time series waveform as normal or abnormal. Specifying the positions of individual beats in an ECG is a different task, and this does not mean that there is currently a dedicated ECG editor.

## Labels for learning the position and shape of objects

### Object detection (bounding box)

Giving Cat to the whole photo is not enough to learn where the cat is. If there are two cats, a rectangle and class have to be specified for each. zae-labeler stores the top-left coordinates, width and height as ratios of the image size. In a 640×480 photo, a box whose top left is at (64,96) and whose size is 320×240 is as follows.

$$
b=(x/W,y/H,w/W,h/H)=(0.1,0.2,0.5,0.5)
$$

![Object detection: a box and relative coordinates](/diagrams/zae-labeler/task-box.svg)

**[Figure 3] Object detection** — The box around the cat in a 160×160 image, expressed in relative coordinates. It is separate from the 640×480 example in the text.

If the display is reduced to 320×240, the top left of the box becomes (32,48) and its size 160×120. The stored relative coordinates stay the same. The `boxes` list of the actual model holds the class and `x,y,w,h`. Drawing boxes is fast, but the background is included too, so it falls short when we want to learn the exact area or outline of an object.

Expressed as an internal payload, the 640×480 example above is as follows.

```json
{"boxes":[{"class":"Cat","x":0.1,"y":0.2,"w":0.5,"h":0.5}]}
```

Even if the two corners are placed in the opposite direction, the actual `BoundingBox.fromCorners` sorts the coordinates, limits them to the relative coordinate range of the image and then rounds them to six decimal places. This ratio can be kept when the whole image is drawn smaller, but if the image was cropped or padded in preprocessing for training, the coordinates have to be recomputed to match that transform. The mere fact that the storage format uses relative coordinates does not mean that such preprocessing is handled automatically.

### Binary and multi-class segmentation

If only the cat's actual region is needed, we have to make a mask instead of a rectangle. A binary mask separates the region of interest from the rest, and a multi-class mask separates the meaning of each region, such as cat and sofa. If the grid size of the image is G, the conceptual representation of a binary mask is as follows.

$$
M\in\{0,1\}^{G\times G}
$$

![Binary segmentation: region of interest and background](/diagrams/zae-labeler/task-binary.svg)

**[Figure 4] Binary segmentation** — Only the cat's region is selected, and the rest is left as background.

For multiple classes, a mask for training can be made by giving each cell a class ID. `SegmentationData` in the actual app manages a `Segment` per class in a map, and each `Segment` keeps the set of selected grid coordinates. A 128×128 grid has 16,384 cells, and 256×256 has 65,536. When the resolution doubles, the number of cells quadruples. The outline of a small ear or tail can be marked in more detail, but the amount of work and the data size grow. Two cats of the same class can be merged into one region per class, so if individuals have to be told apart, the polygon approach below is more suitable. Brushes and automatic region selection are covered in the third article.

![Multi-class segmentation: regions per class](/diagrams/zae-labeler/task-multimask.svg)

**[Figure 5] Multi-class segmentation** — The regions of the cat and the sofa are separated as different classes.

The actual storage structure does not need to list the 0s and 1s of the whole grid every time. If we selected the cells with `x=2,3,4` and `y=4` in one row of a 128×128 grid as Cat, for example, the consecutive coordinates can be compressed into one run. The internal representation of `Segment` uses a set of coordinates, and when moved to JSON, consecutive stretches in each row are expressed like `{"x":2,"y":4,"count":3}`. In the actual JSON, the per-class entries of the `segments` map hold `indices` and `class_label`, and `grid_size` is stored too if it is not the default. To convert this into a pixel mask for training, the runs have to be expanded again and the class IDs and resolution decided.

Why not store every single pixel from the start? What matters during labeling is adding or removing selected regions, and what matters when passing them to a model is a mask array of a fixed shape. If the two are distinguished, a representation good for editing and one good for training can each be chosen. Fine outlines lost in the grid, however, cannot be recovered later by enlarging to the original resolution.

### Polygon

If the regions of two cats have to be separated, the outline of each individual can be expressed as a closed polygon. The app stores a class and a list of vertices in relative coordinates. Connecting the four vertices (0.1,0.2), (0.5,0.2), (0.5,0.6) and (0.1,0.6), for example, gives a rectangle that takes up 16% of the whole image. The actual `PolygonShape` requires at least three points and connects the last point to the first. Unlike a mask, its storage size depends on the number of vertices and its coordinates are kept when enlarged, but expressing complex fur or regions with holes precisely needs more points or a different representation.

![Polygon: outline vertices](/diagrams/zae-labeler/task-polygon.svg)

**[Figure 6] Polygon** — The relative coordinates of vertices placed along the outline are recorded.

One individual can be expressed as follows, for example.

```json
{"class":"Cat","points":[[0.1,0.2],[0.5,0.2],[0.5,0.6],[0.1,0.6]]}
```

The condition of at least three points is only a minimal format check; it does not verify that there is no self-intersection or that the polygon really follows the outline of the cat. A polygon holds more shape information than a detection box and may have fewer points to modify than a mask. For a very complex outline, on the other hand, a brush or region selection may be more convenient.

### Keypoint

When learning a cat's pose or the direction of its face, the positions of the nose, eyes and ears matter more than the outline. The project's classes become point names such as `nose` and `left_eye`, and each individual holds one coordinate per name. If the nose is at (0.5,0.4) and the left eye is hidden, an estimated coordinate and `visible=false` can be recorded. A point not placed and a point that is hidden have different meanings. The model stores a list of points per individual, and specifying a point of the same name again replaces the existing one.

![Keypoint: coordinates per name](/diagrams/zae-labeler/task-keypoint.svg)

**[Figure 7] Keypoint** — Meaningful positions such as the eyes and nose are recorded by name and coordinates. In the 160×160 example of the figure, each number is matched with its relative coordinates, and all three points are visible.

Individuals are distinguished in keypoints because, if there are two cats in an image, two nose coordinates are needed too. The actual payload puts the `points` of each individual under `instances`. For example, `{"instances":[{"points":[{"name":"nose","x":0.5,"y":0.4}]}]}` expresses one individual with only the nose specified. If `visible` is true, it may be omitted from the JSON. When converting coordinates into vectors for training, the order of the points defined in the project and the rules for handling missing and hidden points have to be agreed separately.

## Text span

The position of the answer is needed in sentences too, not only in images. If Seoul is marked as LOCATION in "Seoul is where I met a cat", it becomes a half-open interval with start 0 and end 5. The app stores `start`, `end`, `class` and a `text` for checking. Positions are in UTF-16 code units and the end position is not included. For characters that use two code units, such as emoji, or for text with newline normalization, the positions have to be matched with the position system of the external tokenizer. The current editing helper replaces overlapping spans with the new span, so work that expresses nested entity names needs a separate representation.

![Text span: start and end positions](/diagrams/zae-labeler/task-text-en.svg)

**[Figure 8] Text span** — "Seoul" is given LOCATION, and its start and end positions are recorded.

If 🐈 is added at the very front of the sentence without a space, for example, only one character has been added on screen, but in UTF-16 terms the start position of Seoul becomes 2. If offsets are made simply by counting the characters we see, the output of an external model and the labels of the editor can be misaligned. There is something in common here: the position of the answer is determined by the coordinate system in images and by string indices in text.

## Cross classification, which learns relations between items

Ordinary classification gives a class $y_i$ to one item, whereas cross classification gives a relation $r_{ij}$ to two items. Judging whether images A and B show the same object is an example. The actual `generateCrossPairs` generates only pairs with i < j in input order, and the initial `relation` is an empty string.

$$
P=\{(i,j)\mid 1\le i<j\le n\},\qquad |P|=\frac{n(n-1)}{2}
$$

![Six relation pairs generated from four items](/diagrams/zae-labeler/cross-pairs.svg)

**[Figure 9] The unit of work in cross classification** — Six pairs are generated from four items. The relation values are specified by a person. Reverse pairs and pairs of an item with itself are not generated separately.

Say, for example, that A and B are photos of the same cat and that C and D are photos of other individuals. This is a hypothetical task in which `same` is entered for A–B and `different` for the remaining pairs. Even if the class of all four photos is Cat, the relations between individuals can differ. Multi-label classification gives several attributes to one item, but here the relation between two items is recorded. `same/different` are relation values for explanation, not fixed classes of the app.

An example label can be expressed like `pair: [A, B], relation: same`. This is a conceptual expression showing the meaning of the relation, not the whole stored JSON.

With 100 items there are 4,950 pairs, and with 1,000 there are 499,500. The time and space of the current implementation, which makes every pair, are therefore O(n²). Tasks in which the relation depends on direction, or inputs that contain duplicate IDs, need a separate policy. [Actual pair generation code](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/utils/cross_pairing.dart).

## Managing different answers in one tool

As we have seen, the same photo can become one class, several classes, a list of boxes, a mask, or points per individual, depending on the purpose of labeling. What, then, can be shared instead of building a separate tool for each? Reading and displaying the original, moving to the next item and storing the answer linked to that item are all needed. What has to differ is the structure of the answer and the operations that modify it.

This distinction is the starting point of the next article. It looks at which of file reading, screen composition and label storage can be moved into a common part while implementing several editors, and explains, conversely, which behaviors should be left to each task.

Actual implementation: [supported modes](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/label_types.dart), [classification](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/classification_label_model.dart), [mask](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/segmentation_data.dart), [box](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/bounding_box_label_model.dart), [polygon](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/polygon_label_model.dart), [keypoint](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/keypoint_label_model.dart), [text](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/text_span_label_model.dart).
