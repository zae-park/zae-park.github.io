---
title: "Assisting Labeling with Image Processing Algorithms"
lang: en
translation_key: zae-labeler-image-annotation
date: 2026-12-20 12:02:00
tags: [zae-labeler, Data Annotation, AI Research]
categories: AI Research
project: zae-labeler
series: Dataset Annotation
series_order: 3
summary: "Grid masks, color-based region growing and boundary tracing."
mathjax: true
---

To record the region of an object in an image as a label, a class name alone is not enough. The position the object occupies in the image has to be marked directly. But does a person have to specify every pixel one by one?

In the previous article, each editor used a common loader and storage and implemented only the editing logic it needed separately. Mask editing is a case that shows well why they were separated this way. Painting a wide region such as a cat's body and following the boundary of its fur or ears are each easier with different operations. Most of the whole region can be specified easily, but modifying small parts of the boundary can take a lot of time.

Couldn't we assist such work with color similarity, connectivity and brightness gradients, which are familiar from image processing? Even without a separate trained model, candidate regions are computed from the characteristics of the image, and a person corrects them directly. The goal is not to determine the answer of every image automatically but to reduce the operations repeated to make the answer.

## How masks are edited

A grid-based mask assigns a class to each cell. At low resolution there is less to edit, but fine boundaries are hard to express. Raising the resolution improves expressiveness, but the input burden grows too.

The public change history of zae-labeler records grids of 32 to 256, a round brush and continuous stroke handling.[^1] Connecting the input points while the mouse moves helps reduce the gaps that can arise when it is moved quickly.

Mouse events are not a continuous curve but coordinates collected over time. If only (2,2) and (8,5) are delivered on the grid, for example, stamping the brush at only the two points misses what lies between. Bresenham selects the cells between two points by accumulating an integer error. In this example, (2,2), (3,3), (4,3), (5,4), (6,4), (7,5), (8,5) is a possible connecting path. Some cells may differ depending on how ties are handled. Applying a round brush of radius r at each center gives the following region.

$
B_r(c)=\{p:\|p-c\|_2^2\le r^2\}
$

A brush of radius 1 contains five cells: the center and those above, below, left and right. Merging the brush regions of consecutive centers can reduce gaps even in fast movement. This is a conceptual explanation of the brush, not the result of replaying actual UI events.

![Comparing brush input points with a connected stroke](/diagrams/zae-labeler/brush-example.svg)

**[Figure 1] Connecting input points** — A reference computation applying a brush of radius 1 to the same two input points.

In the actual app, `brushSize` is a size that corresponds to the diameter; small brushes (size 3 or less) use a square stamp, and larger brushes select a shape close to a circle. At size 3, for example, nine cells of 3×3 are stamped if the edge is not touched. The five cells of radius 1 in the figure above are a reference simplified to explain the principle of connection, and differ from the behavior of the actual size 3.

In actual editing, a stroke starts when the mouse is pressed, and on every movement the two input points are connected and stamped. Even if the same cell is passed twice, duplicate coordinates do not accumulate because they are managed in a `Set`. When the button is released, the accumulated stroke is applied once. If a selected cell was in the mask of another class, it is removed from the existing class and added to the current one. The eraser only removes from classes. In effect, moving the hand quickly on screen, going beyond the grid and several classes overlapping are handled at different stages.

Think also of changing the grid size from 64 to 128. One existing cell can be remapped to occupy 2×2 cells in the new grid, but we cannot know what fine outline was actually inside it. When the resolution is lowered, on the other hand, cells of several classes can gather into one, and the current resampling has a part that resolves class conflicts by order. This is why it is important to decide the resolution of the desired answer before starting work. [Mask editing ViewModel](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/view_models/segmentation_labeling_view_model.dart).

## Selecting a region of similar color at once

Think of an image in which the colors of the background and the object are clearly different. If we compare the surrounding colors from one point inside the object and expand the connected region, we can reduce the area a person has to specify.

![The difference between a manual mask, region growing and boundary tracing](/diagrams/zae-labeler/mask-en.svg)

**[Figure 2] Editing assistance based on image processing** — Manual selection, color-based growing and boundary tracing compared with synthetic shapes. These are not results of an actual run.

The color difference between the starting point $s$ and a candidate cell $p$ is normalized.

$$
d(s,p)=\frac{\sqrt{(R_s-R_p)^2+(G_s-G_p)^2+(B_s-B_p)^2}}{255\sqrt{3}}
$$

The selected region is the set of cells that satisfy $d(s,p)\le \tau$ and are 4-connected to the starting point. Connectivity is checked with BFS.

It is important here that colors are compared against that of the starting point. If we only checked whether the color difference between two adjacent cells is small, we could follow a region whose color changes little by little and end up connected to a color entirely different from that of the starting point. The actual implementation searches the cells above, below, left and right from the starting point with a queue, and checks whether each candidate is within the allowed distance from the color of the starting point. Positions already examined are not searched again. If two objects of the same color are apart, for example, they satisfy the color condition but are not connected, so a single click does not select both. Cells that touch only diagonally are also excluded under 4-connectivity.

![Result of computing color growing on a synthetic circle image](/diagrams/zae-labeler/computed-fill.svg)

**[Figure 3] Result of color growing** — A synthetic 30×30 circle with center (15,15) and radius 10, `tolerance` 0.1. Green marks the 317 cells computed by reproducing the same rule in JavaScript. It is neither an app screenshot nor the result of running Dart.

For the same circle image, a separate synthetic condition was made with background RGB=(220,220,220) and object RGB=(120,80,40). The normalized distance between the two colors is about 0.564. At `tolerance` 0.1, therefore, only the object is selected, and at 0.6 the background is connected too.

![Region growing actually computed at two thresholds](/diagrams/zae-labeler/tolerance-results.svg)

**[Figure 4] Leakage by threshold** — The result of running 4-connected BFS on a separate synthetic 30×30 input. It is a JavaScript reference implementation, not a run of the app.

Growing based on color similarity suits situations in which boundaries are clear, but the region can leak because of shadows or a similar background color. An editing flow in which a person can correct the result is therefore important.

In real photos, the bright fur of a cat and its fur in shadow belong to the same object, but their RGB distance can be large. Which is more convenient, clicking each with a low threshold and adding them up, or selecting broadly with a high threshold and then erasing the background, depends on the photo. If a person has already drawn the boundary, on the other hand, we may want to fill the inside at once whatever the original colors are. So color-based region growing and filling a connected region of the current mask should be thought of as different tools.

Unlike color growing, mask filling does not look at the RGB of the original image. It finds the region connected with the same value as the starting cell in the mask already drawn. If we draw the border of a square with x,y from 1 to 4 on a 6×6 grid, 4 cells remain inside and 20 outside. Clicking inside fills only the 4 cells, and if the border is broken, filling can extend outside. It is therefore useful when a person has specified a closed boundary, even if the color difference is small.

![Connected regions inside a closed mask and when the boundary is broken](/diagrams/zae-labeler/mask-connectivity.svg)

**[Figure 5] Connectivity of mask filling** — On a 6×6 grid, a closed boundary separates the 4 cells inside, but if one cell is broken, the remaining 25 cells are connected. The grid is for explanation.

## A path that follows the boundary

Even if the color inside a region is not uniform, the brightness change at its boundary can be clear. The Sobel operator computes the horizontal and vertical brightness gradients of an image.

$$G=\sqrt{G_x^2+G_y^2}$$

The basic idea of boundary tracing is to express strong edges as low movement costs and find the minimum-cost path between two anchor points. E, the Sobel strength normalized by its maximum, is used for the actual movement cost. The change records of zae-labeler include a Sobel-based minimum-cost path.[^1]

First, RGB is converted to brightness.

$
L=(0.299R+0.587G+0.114B)/255
$

In a 3×3 window on a vertical edge that changes from black to white, if the left column is 0 and the right column is 1, the horizontal response is 4 and the vertical response 0. If all the cells have the same brightness, on the other hand, both responses are 0. The actual implementation normalizes the magnitude by the maximum response over the whole grid. If there are several strong edges, the path may move to an edge other than that of the desired object.

The two Sobel kernels are as follows.

$$
K_x=\begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix},\quad K_y=\begin{bmatrix}-1&-2&-1\\0&0&0\\1&2&1\end{bmatrix}
$$

$$
P^*=\arg\min_P\sum_{(u,v)\in P}s(u,v)[0.05+(1-E(v))^2]
$$

![Sobel edge strength and the computed minimum-cost path](/diagrams/zae-labeler/computed-edge.svg)

**[Figure 6] Result of boundary tracing** — On the same synthetic circle, the Sobel strength and the minimum-cost path from (5,15) to (15,5) were computed. Orange is the computed path, and the blue dotted line is a straight line for comparison. It is a JavaScript reproduction that used linear minimum selection instead of Dart's heap, so paths with tied costs may differ.

For an orthogonal move, the cost is 0.05 if E=1 and 1.05 if E=0. The cost of one cell in a flat region equals that of 21 cells on a strong edge. The actual implementation adds a default margin of 12 cells to the rectangle of the anchor points and searches with Dijkstra and a binary heap. For a search region of A cells, the time is O(A log A) and the space O(A), and computing Sobel is a separate O(N²). If the boundary leaves the search range, it can be missed. If there is no image, a Bresenham straight line is used instead.

Actual tracing allows movement in 8 directions, and a length correction of about 1.4142 is applied to diagonal moves. So it does not simply keep choosing the nearest point; it compares the cost accumulated from the starting point to the current candidate, and updates the previous-cell information when a smaller path is found. At the destination, the path is restored by tracing back through the previous cells.

Connected to user operations, after the first anchor point is chosen, the path is previewed while the mouse moves, and it is confirmed when the next point is clicked. The actual editor connects paths so that the last point of the previous path and the first point of the new one are not duplicated. Two points alone do not tell us the whole outline of the cat, so anchor points are added where the direction changes sharply or where a strong edge of an adjacent object appears. If closing is performed with three or more anchor points, the last point is connected to the first too, and it moves on to filling the inside, described in the next section. Drawing the preview line is distinguished from the time at which the label is confirmed. [Region growing and boundary tracing computation](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/logic/mask_tools.dart).

The brush and polygon editors of Label Studio are also representative ways for a person to specify regions.[^2] The point of the comparison is not that a particular product lacks editing features but how much manual input can be assisted by using the characteristics of the image.

## Filling the inside of a polygon

After the adjacent vertices of the outline are connected with Bresenham, a horizontal line is drawn from the center of each cell and the number of crossings is counted. Odd is judged to be inside and even outside. Outline cells are included separately.

$$
M(x,y)=\mathbf{1}\left[\#\operatorname{crossings}(x+0.5,y+0.5)\bmod 2=1\right]
$$

This is the formula for judging the inside; including the outline and clipping to the grid range are applied separately.

Connecting (1,1), (4,1), (4,4) and (1,4), for example, gives 16 cells including the outline and the inside. A horizontal line through the center of an inside cell meets the right boundary once, so the cell is judged to be inside. Coordinates outside the grid are cut off. This example is the same as the expected value in the unit tests below, and Dart was not run this time.

The actual `fillPolygon` computes and sorts the positions at which the horizontal line through the cell centers of each row crosses the edges of the polygon. It groups the crossings in twos from the left and fills the cells between them, and includes the boundary cells computed with Bresenham in the result too. If this set of cells is passed to the common mask application path explained earlier, removing duplicates between classes and undo can be used in the same way. This is why there is no need for a separate label storage format for boundary tracing.

## Behavior that can be checked with synthetic input

| Synthetic test input | Expected value stated in the code |
| --- | --- |
| 10×10, black 4×4 in the center, `tolerance` 0.1 | 16 cells inside, 84 outside |
| `tolerance` 1.0 | 100 cells |
| Closed mask border on 6×6 | 4 cells inside |
| Circular boundary of radius 10 | Path lies within radius 8 to 12 |

These are assertions in the [unit tests](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/test/features/label/logic/mask_tools_test.dart), not results run this time. IoU and editing time on real photos need separate experiments.

We can think of a comparison experiment that applies the manual brush, color growing and boundary tracing to the same synthetic image. If IoU with the true mask, the number of user inputs and the completion time are measured together, accuracy and editing burden can be distinguished. This article currently has no actual measurements, so it claims no performance advantage.

## Which tool should be used when?

If most of the body has to be selected in a cat photo, for example, we can first try specifying the large region with color growing. If the background and the fur are so similar in color that it cannot be selected at once, we use boundary tracing while adding a few anchor points on the outline, and fill the closed region. Finally, parts the algorithm missed, such as the tips of the ears, or the sofa wrongly included, are corrected with the brush and eraser. Rather than saying that one of the three tools is always more accurate, it is more meaningful to compare which operations can be reduced at each stage of completing one mask.

This is an approach in which a person specifies the region and the algorithm takes care of repeated computation. What if, then, there were a model that made candidates for the region or class of the cat from the start? The next article uses model predictions as a draft instead of starting points provided by a person, and looks at the process that converts them into actual labels and continues to correction and approval.

[^1]: [Mask editing change](https://github.com/zae-park/zae-labeler/commit/0049fd44), [Image processing assistance change](https://github.com/zae-park/zae-labeler/commit/a0e0a3eb).
[^2]: [Label Studio image segmentation guide](https://labelstud.io/templates/image_segmentation.html).
