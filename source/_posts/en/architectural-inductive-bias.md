---
title: "Architectural Inductive Bias: Building Symmetry and Relations into a Model"
lang: en
translation_key: architectural-inductive-bias
date: 2026-12-31 09:00:00
tags: [Inductive Bias, Equivariance, Deep Sets, GNN, Attention]
categories: AI Research
mathjax: true
summary: Starting from the same heartbeat read at different positions, this article works through rotated filters, reordered sets and relabeled graphs by hand, and uses the meaning of the output to decide what to share and what to preserve.
---

Suppose you cut a segment from an electrocardiogram (ECG) and marked where the heartbeat is. Then you cut the same recording again, starting slightly earlier. The same heartbeat now appears further to the right. If a model read the first segment correctly, will it read the second one correctly too?

The [introduction](../../30/inductive-bias-introduction/) compared a line and a polynomial that both pass through the three points $(0,0),(1,1),(2,2)$. Their training errors were equally zero, but at input 4 one predicted 4 and the other 16. With ECGs too, getting the observed segments right does not by itself tell us how a model will behave on a new one.

This time, though, we know one thing in advance. If the same heartbeat moved 20 steps to the right, the mark pointing to it should also move 20 steps to the right, provided the heartbeat is fully visible in both segments. **Can we build a model that satisfies this relation before training even begins?**

## Four assumptions in the same detector

First think of a case the model is likely to miss. Every training segment was cropped so that the heartbeat was in the center. A detector that only looks at the center can then score well. How do we block this shortcut through position?

Start by changing the model's architecture. Build one small filter that examines the waveform and reuse it across the whole segment. The model loses the freedom to assign a special filter to the center. Assumptions placed on the learnable functions through the arrangement of connections and weights are called **architectural inductive bias**.

Now leave the architecture alone and change what we minimize, the objective. If we keep a separate filter at each position and add the sum of squared weights to the loss, solutions with large coefficients are put at a disadvantage. That does not make the filters at different positions equal. If sharing is the goal, penalizing differences between neighboring filters is more direct. Even then, if it reduces the training error enough, two filters can accept the penalty and still differ.

With the objective fixed as well, the optimization process can implicitly prefer particular solutions. We will call this effect implicit optimization bias. For example, if two sensors always read the same value and both inputs are $s$, the prediction is $(w_1+w_2)s$. Any weights with the same sum have the same loss. The gradients of the two coefficients are equal, so gradient descent with a shared learning rate leaves the initial difference $w_1-w_2$ intact. Scale the updates of the two coordinates differently, and that difference changes too. If noise later appears in only one sensor, it reveals which of the two the model came to trust more.

What if the initial values themselves were learned on an earlier task? When past experience influences learning on a new task in this way, we will call it learned bias. If a feature extractor is first trained to restore missing parts of waveforms from many recordings and then used for heartbeat detection, the new task starts from filters that have already formed. If they also learned the noise of the previous device, this starting point can be a disadvantage.

![Where architecture, objective, update rule and pretraining act in the same ECG detector](/diagrams/architectural-inductive-bias/bias-origin-en.svg)

**[Figure 1] Where choices diverge in the same learning problem** — Filter sharing, a penalty, an update path and pretrained initial values can all be used in one model. The update path is an example that illustrates the principle.

The restriction and preference discussed in the introduction distinguish between excluding candidates altogether and ranking the candidates that remain. Here we asked **where that difference came from**. The four sources are a distinction made for explanation; the way data is constructed, such as centering the heartbeats at the start, and augmentation also affect learning. In this article, we focus on relations that hold whatever values the weights learn.

## Which assumptions should go into the model?

When building an ECG detector, we often start by debating whether to use a CNN or a recurrent network. But the same CNN can be built to read the shape of a single beat or the rhythm across several beats. Before picking a model by name, consider which pieces of the input need to be connected to produce the answer.

### What can nearby samples alone tell us?

**Locality** is the assumption that useful patterns exist among nearby values. When looking for the point where an ECG rises sharply, the voltage at a single moment is hard to distinguish from a stretch where a high value is briefly sustained. The difference from the previous sample tells us which way the voltage is changing. A narrow one-dimensional convolution learns rules that combine neighboring samples like this. But to know whether the peak we just found came earlier than usual, we have to look back to the previous peak. One short window may not contain that information.

### How far can we see by combining small features?

**Compositionality** is the assumption that simple features can be combined into more complex ones. If the first layer found rises and falls separately, the next can look for a fall following a rise and identify a candidate peak.

Stack two layers of width-3 filters, both with stride 1. Three consecutive outputs of the first layer see original inputs 1–3, 2–4 and 3–5. When the first output of the second layer combines these three, its receptive field, the range of original inputs that can influence it, is 1–5. Because the windows overlap, the width is 5 rather than 9. A wider range does not automatically produce useful combinations. If the first layer kept only the absolute value of the change, for example, the next layer has already lost the evidence that distinguishes a rise from a fall.

### What if the same waveform appears at a different position?

**Symmetry** is the assumption that when the input is changed in a certain way, its relation to the answer is preserved. If we recrop an ECG segment and the peak moves, the detected position should move by the same amount. In a CNN that applies the same filter everywhere, windows containing the same values give the same response. If instead we want to measure the delay from a stimulus to the heartbeat, we need an absolute time reference. Keeping only the single largest response, wherever it occurred, makes the delay impossible to compute.

### Are sensors stored side by side really neighbors?

**Relational bias** concerns which entities should exchange information. When signals from several chest sensors are written to a file, the column order may simply be the order in which the cables were plugged in. If we group columns in threes in that order, rewiring alone changes who the neighbors are. A graph neural network whose nodes are sensors, with edges between pairs that are close on the body, can gather values from physical neighbors regardless of column order. But if the difference between two distant sensors matters, a single layer that connects only near neighbors has difficulty comparing them directly.

### How should the past inform the current decision?

**Sequential bias** is the assumption that earlier order and state matter for interpreting the current observation. If the last three beat intervals were 1.0, 0.8 and 0.6 seconds, the intervals are getting shorter. Read in reverse, the average is still 0.8 seconds, but the trend is the opposite. A recurrent neural network (RNN) or a state space model (SSM) updates the state received from the previous step with the new observation and passes it on. In real-time detection, this carries context forward without looking into the future. But if the state preserved only the average, the two trends cannot be told apart. What to keep also has to be designed.

These five can overlap in a single model. Consider a detector that reads the shape of each beat with a small window and accumulates the results in a state over time. The first stage alone hides two decisions. How wide should the window be? And when it moves, should it reuse the same coefficients? Weight sharing is how the second decision is implemented. Separating the two lets us count exactly which freedoms a CNN gives up.

## Is looking nearby enough?

Write a linear layer that turns five inputs into three outputs. There is one channel, and we omit the intercept. The output index $j$ runs from 0 to 2. A fully connected layer learns separate weights for all five inputs at each output.

$$
y_j=\sum_{i=0}^{4}W_{ji}x_i.
$$

Now let each output see only three consecutive inputs. The window moves one step at a time, with no padding at the ends. The number of weights drops from 15 to 9.

$$
y_j=\sum_{k=0}^{2}W_{jk}x_{j+k}.
$$

Even if the first window learned to find a rise, the next can find a fall. The two windows share two inputs but have their own coefficients for them. If we keep only the relative position $k$ within the window and drop the output position $j$ from the weight's index, all three windows perform the same test.

$$
y_j=\sum_{k=0}^{2}w_kx_{j+k}.
$$

This is the operation that deep learning libraries usually call convolution. Here we write it as cross-correlation, without flipping the kernel. With $x=(1,2,3,4,5)$ and $w=(1,-1,0)$, the first window gives $1-2=-1$ and the next two give $2-3=-1$ and $3-4=-1$.

![In three layers connecting 5 inputs to 3 outputs, the number of weights falls from 15 to 9 to 3](/diagrams/architectural-inductive-bias/locality-sharing-en.svg)

**[Figure 2] Same window, different lessons** — In the center, each output has its own three weights. On the right, connections at the same relative position in the window share one weight.

All three outputs were equal because the input increases at a constant rate. Changing the last value makes no difference, since the last coefficient of this kernel is 0. Change the fourth value to 7, however, and the last output becomes $3-7=-4$. What sharing guarantees is the same rule of computation; the results of the windows may differ. On a device whose calibration varies by measurement position, the sharing itself becomes a constraint.

## When the input moves, how should the answer change?

If the same heartbeat moves, the answer to whether the segment contains a heartbeat stays the same. If we ask which samples belong to the heartbeat, the answer mask has to move too. Even when the two tasks use the same feature extractor, they need to aggregate its results differently.

With images we can consider rotation as well. Take an L drawn on a 7×7 grid and turn it 90 degrees clockwise. If the task is to find the L shape regardless of orientation, the answer is still L. If the task is to find the filled cells, the answer moves cell by cell. If the task is to identify the orientation, the answer changes from 0 to 90 degrees even though only one label is output.

![How the shape class, position mask and orientation label change for an original L, its rotation and its translation](/diagrams/architectural-inductive-bias/task-symmetry-en.svg)

**[Figure 3] Even a classification answer can change under rotation** — Moving the original one row down and two columns to the right keeps its orientation. Rotating it keeps the name of the shape but changes the orientation.

Let $T_g$ be the operation that applies a transformation $g$ to the input, and $\rho(g)$ the one that applies it to the output. A function $F$ is equivariant if transforming the input and then predicting gives the same result as predicting first and then transforming the output accordingly.[^geo]

$$
F(T_g x)=\rho(g)F(x).
$$

If $\rho(g)$ is the identity for every $g$, we get invariance. If we need to read the orientation but first averaged the responses of the four directions and lost it, no number of classification layers added afterward can recover the difference. How, then, can we recognize a rotated shape and still preserve its orientation?

## Reading one filter in four directions

An ordinary CNN has a filter that finds an L. Rotate the image and the input pixels turn, but the filter's coefficients stay where they are. Adding rotated examples during training can encourage responses to other orientations. It does not tie the filters for different orientations together as exact rotated copies.

What if we learned one filter and produced the other three by rotating it? Place the following kernel unchanged at the center of a 5×5 input and fill the surroundings with 0.

$$
K=\begin{pmatrix}2&0&0\\1&0&0\\1&1&0\end{pmatrix}.
$$

At the center, the original filter's response is $2^2+1^2+1^2+1^2=7$. The filter rotated 90 degrees clockwise has $(1,1,2)$ in its first row, 1 in the first cell of its second row and 0 elsewhere. Adding the products where it overlaps the original pattern gives $2+1=3$. Moving this computation one step at a time horizontally and vertically produces a 3×3 response map for each direction.

![Across four directional filters and 3×3 response maps, rotating the input causes both a spatial rotation and a cyclic shift of the direction channels](/diagrams/architectural-inductive-bias/group-convolution-en.svg)

**[Figure 4] The response of 7 does not vanish; it moves to the next direction** — At the center position, the values read from 0 degrees in steps of 90 change from $(7,3,0,3)$ to $(3,7,3,0)$. Away from the center, the rotation of the map itself also has to be checked.

Let $R$ be a clockwise rotation by 90 degrees and $M_k$ the response map for direction $k$. Then $M_{(k+1)\bmod 4}(Rx)=R M_k(x)$, because rotating the input and the filter together keeps the pairs of pixels that were multiplied matched up. Four rotations bring us back to the start. The set of these four rotations is $C_4$.

### Which direction's neighbors should the next layer see?

The features made by the first layer have a direction as well as coordinates. If a filter in the next layer referred to the neighbor on the right, rotating it clockwise should make it refer to the neighbor below. The direction channel it refers to must also advance by one. Handle the shifts in position and direction separately, and it is easy to miss one of them.

Cohen and Welling's Group Equivariant CNN treats both as a single transformation.[^group] Combine a translation $t$ on the integer grid and a rotation $r$ into $g=(t,r)$, which sends a point $y$ to $ry+t$. Then $g^{-1}y=r^{-1}(y-t)$. Applying $h=(s,q)$ first and then $g$ gives $gh=(t+rs,rq)$. The direction of the second translation is rotated too, so the translations cannot simply be added. This structure is written $p4=\mathbb Z^2\rtimes C_4$.

The first layer compares an input $f$ on the plane with transformed filters $\psi$. It yields one response for each position and direction, which makes it a lifting from a function on the plane to a function on the group.

$$
(f\star\psi)(g)=\sum_{y\in\mathbb Z^2} f(y)\psi(g^{-1}y).
$$

In the next layer, both the input $F$ and the filter $\Psi$ live on the group $G=p4$. This time we go through every neighbor $h$, including its direction. The sum over feature channels is omitted.

$$
(F\star\Psi)(g)=\sum_{h\in G}F(h)\Psi(g^{-1}h).
$$

When the input is transformed by $u$, the value that arrives at a new position $h$ was originally at $u^{-1}h$. Write this as $(L_uF)(h)=F(u^{-1}h)$ and recompute the sum with the substitution $h=uh'$.

$$
\begin{aligned}
&((L_uF)\star\Psi)(g)\\
&=\sum_h F(u^{-1}h)\Psi(g^{-1}h)\\
&=\sum_{h'} F(h')\Psi(g^{-1}uh')\\
&=(F\star\Psi)(u^{-1}g).
\end{aligned}
$$

Here $g^{-1}u=(u^{-1}g)^{-1}$, and relisting the group elements neither drops nor repeats a term. So the last line is the original output transformed by $u$. For the first layer, we can relist the grid points in the same way.

For shape classification that ignores orientation, we can combine the responses over directions at the end and then aggregate over positions. For segmentation, we have to keep the positions. This derivation does not cover reflections, changes of scale or arbitrary angles. We also need to account for pixels cut off by a finite window, positions skipped by a stride and values changed by interpolation during rotation. Figure 4 computes the first layer for the four directions that preserve the grid exactly.

## How do we read measurements that have no order?

Three events detected in one recording had magnitudes $1,2,4$. Sometimes the detector emits them in time order, sometimes in order of confidence. The question is about the total magnitude and spread of the three events, so $[1,2,4]$ and $[4,1,2]$ are the same data. If we ask whether the magnitude grows over time, however, we lose the answer the moment we discard the order.

What happens if we concatenate the three values and feed them to an MLP? If a neuron in the first layer has weights $(1,2,3)$, the first ordering gives $1+4+12=17$ and the second gives $4+2+6=12$. An MLP can also learn a function that does not depend on order, but as long as it can use a different coefficient for each input slot, the property does not come for free.

Instead, apply the same transformation to each value, whichever comes first, and then add. In the basic form of Deep Sets, $\phi$ produces features for each element and $\rho$ computes the final answer from the combined features.[^sets]

$$
F(X)=\rho\left(\sum_{i=1}^{n}\phi(x_i)\right).
$$

Here $\rho$ is the function applied after the sum. The symbol is used differently from before, when it denoted the transformation of the output. Let $\phi(x)=(x,x^2,1)$ and output the sum as it is for now:

$$
\begin{aligned}
&(1,1,1)+(2,4,1)+(4,16,1)\\
&=(7,21,3).
\end{aligned}
$$

Moving the last term to the front gives the same sum, because every element used the same function and only the order of addition changed. If $\rho$ takes these three values and computes the mean and variance, the results are still the same. The variance, for example, is $21/3-(7/3)^2=14/9$.

![Applying the same elementwise transformation to two orderings and summing gives 7, 21, 3 in both cases](/diagrams/architectural-inductive-bias/deep-sets-en.svg)

**[Figure 5] Why keep the count in the sum** — The last coordinate increases by 1 for each element that arrives. With an average, this coordinate would be 1 both for a recording where the value 1 occurs twice and for one where it occurs three times.

When the number of repetitions matters, the data should be treated as a multiset, in which the same value can appear several times. If we only want the average magnitude regardless of the number of samples, averaging is the natural choice. Nor does summing preserve every difference. $(0,3,3)$ and $(1,1,4)$ are different, for example, but both have the summary $(6,18,3)$ under the features we just made. Once they have become the same vector, no later function can tell the two inputs apart.

What we showed directly here is that the answer does not change when the order does. The representation theorem in the original paper deals with finite sets over a countable space of elements, and treats uncountable cases such as the reals separately, with a fixed set size. It does not follow that these three coordinates suffice for arbitrary continuous inputs and every size, or that a model trained on three elements will be accurate on 300.

## The same three sensors, connected differently

Three sensors all reported 1. In one device they are connected in the order $a$–$b$–$c$; in another, $a$ and $c$ are connected as well. Now we want each sensor to add up the measurements of its directly connected neighbors. Looking only at the elements, both devices are $[1,1,1]$. However sophisticated the elementwise transformation, the two devices cannot be distinguished if the connections were never given as input.

In the first device, $a$ and $c$ receive one value each and $b$ receives two. In the second, all three receive two. Message passing in a graph neural network (GNN) generalizes this computation into a learnable form.[^graph]

$$
\begin{aligned}
m_i&=\sum_{j\in\mathcal N(i)}\phi(h_i,h_j,e_{ij}),\\
h'_i&=\psi(h_i,m_i).
\end{aligned}
$$

$h_i$ is the current feature of sensor $i$, $\mathcal N(i)$ is its set of neighbors, and $e_{ij}$ is information attached to the connection between two sensors, such as distance. $\phi$ creates the message one neighbor sends, and $\psi$ determines the new state from the gathered messages and the current feature. If $\phi$ sends $h_j$ unchanged and $\psi$ simply returns the total, we get the neighbor sums computed above.

![A three-node path and a triangle have different neighbor sums, and renaming the nodes also changes the order of the results](/diagrams/architectural-inductive-bias/graph-relations-en.svg)

**[Figure 6] Changing connections versus changing names** — The neighbor sums are $(1,2,1)$ for the path and $(2,2,2)$ for the triangle. If we only rename the nodes of the path by $a\to b,\ b\to c,\ c\to a$, the results in the order of the new names are $(1,1,2)$.

In the renaming experiment, the sensor in the middle still has two neighbors; it is just called $c$ now. Move the features and connections together, and the same messages arrive at the corresponding nodes. If every node uses the same function and aggregates its neighbors regardless of their listing order, the output follows the names. This is permutation equivariance at the node level.

When we need one answer for the whole device, we can combine the node outputs again. The two devices above give 4 and 6. The names are gone, but the effect of the connections remains. Of course, different graphs whose nodes all have the same degree and identical initial features may not be distinguished this way. What information the neighbors sent, and what was added up, both matter.

## When the neighbors are not known in advance

When sensors at different positions detect an event, which sensors are worth consulting can vary from case to case. Leave every pair of sensors open as a candidate and compute from the current input how much weight to give each one. In self-attention, each element compares a query, representing what it is looking for, with keys, representing what each element responds to, and gathers values according to the resulting weights.[^attention]

Let the features of elements $a,b,c$ be three distinct one-hot vectors. These vectors travel with their elements and do not indicate a slot in the array. Apply the same projections to the matrix $X$ that stacks the three rows. To make the computation easy to follow, we fix the coefficients, which would normally be learned, to these values:

$$
\begin{aligned}
W_Q=W_K&=(1,2,0)^\top,\\
W_V&=(2,4,8)^\top.
\end{aligned}
$$

Compute $Q=XW_Q$, $K=XW_K$ and $V=XW_V$. In the order $a,b,c$, $X$ is the identity matrix, so $Q=K=(1,2,0)^\top$ and $V=(2,4,8)^\top$. The dimension $d_k$ of the query and key is 1, so the factor dividing the scores is also 1 here.

$$
\begin{aligned}
S&=\frac{QK^\top}{\sqrt{d_k}}
=\begin{pmatrix}1&2&0\\2&4&0\\0&0&0\end{pmatrix},\\
A&=\operatorname{softmax}_{\rm row}(S),\\
O&=AV.
\end{aligned}
$$

The first row, seen by $a$, has scores $(1,2,0)$. Exponentiating each score and dividing by the row's sum gives weights of about $(0.245,0.665,0.090)$. The first output is therefore $(2e+4e^2+8)/(e+e^2+1)\approx3.87$. For $c$ all three scores are 0, so it weighs the three values equally and gets $14/3$.

![Reordering a b c to c a b permutes both the rows and columns of the attention scores and probabilities, but only the rows of the output](/diagrams/architectural-inductive-bias/attention-permutation-en.svg)

**[Figure 7] Why both the rows and columns of the table must move** — Rows are the elements that read values; columns are the elements being referenced. The output for $(a,b,c)$ is about $(3.87,3.83,4.67)$. Moving $c$ to the front gives $(4.67,3.87,3.83)$. The calculation used values before rounding.

Multiplying by a permutation matrix $P$ on the left reorders the rows. For the new input $PX$, all of $Q,K,V$ change in the same way. The denominator of each row is the same sum even when the columns are relisted, so the correspondence between rows and columns survives the softmax.

$$
\begin{aligned}
S'&=PSP^\top,\\
A'&=PAP^\top,\\
O'&=(PAP^\top)(PV)=PO.
\end{aligned}
$$

The $P^\top P$ in the middle disappears because the columns each weight points to and the rows of the values actually read were moved together. In the GNN, the given connections determined the neighbors; here, the weights were computed from the features of every pair. In both cases, the correspondence can be preserved when the storage order of the elements changes.

But in “eat, then sleep” and “sleep, then eat”, the order of the actions changes the meaning. And when predicting the next token, we must not read words that have not arrived yet. If an absolute position vector $E$ is fixed to each slot, then in general $PX+E\ne P(X+E)$. A fixed triangular mask $M$ that hides the future also generally differs from $PMP^\top$. An experiment that moves only the tokens has to be distinguished from one that also rearranges the positional information or the mask.

## How do we test the assumptions built into an architecture?

Return to detecting an L shape. Whether the model gives the same answer on a rotated image, and whether that answer is correct, must be checked separately. A classifier that answers L to everything passes the first test perfectly.

First create positives and negatives together. Let positives be L shapes, whose two strokes meet at their ends, and negatives be T shapes, where one stroke meets the middle of the other. We vary stroke length, thickness and background noise, and the name of the shape stays the same under rotation. Split by original first, so that variants of one original are not scattered across training and evaluation.

- **New cases from the same distribution** place the shape in the upper-left region of the grid in the reference orientation, as in training, but use independent originals.
- **Cases that change only the position** keep the orientation fixed and move the shape to the lower-right region. Leave a margin so that the shape is not cut off in either region.
- **Cases that change only the orientation** fix the center of the shape's minimal bounding rectangle and rotate it 90 degrees clockwise. Rotating the whole grid, as in Figure 3, would also move a shape that is off center, so we change the pivot here. Combinations that change both position and orientation are held out separately, to check what happens when the two changes overlap.

We compare an ordinary CNN, a CNN with rotation augmentation and a G-CNN that shares filters across four directions, using the same split of originals, random seeds and number of updates. Augmentation is applied only to training originals. If the augmented model has already been shown 90 degrees, its rotation evaluation tests new originals at a familiar angle. We cannot call it an angle unseen by all three models. Even when one kernel is rotated and reused, computing responses in four directions has a cost, so comparisons at matched parameter counts and at matched compute are kept separate.

![A plan that separates position from rotation, set permutation from set size and graph names from graph size, and measures equivariance error separately from task performance](/diagrams/architectural-inductive-bias/experiment-plan-en.svg)

**[Figure 8] Testing transformed versions of a case, and testing new cases** — Train and ID share only the distribution of position and orientation; their originals are different. The center grid changes only the orientation at the same position as the left one, and the right grid keeps the orientation and changes only the position. The model trained with 90-degree augmentation is evaluated on new originals at an angle it has already seen. For sets, we distinguish shuffling the same elements from receiving more elements. For graphs, we likewise separate changing only the names from supplying a larger graph. This is an experimental plan; no performance has been measured yet.

To compare the outputs before and after a transformation in the same coordinate system, we apply to the first prediction the transformation that the answer should follow. Adding a small positive $\varepsilon$, so that the denominator does not vanish at the zero vector, gives a relative error:

$$
E_g(x)=\frac{\lVert F(T_gx)-\rho(g)F(x)\rVert_2}
{\lVert F(x)\rVert_2+\varepsilon}.
$$

For shape classification, set $\rho(g)$ to the identity and compare the class scores. For segmentation, rotate the predicted mask; for directional features, move the channels as well. If some region was cut off, compare only the corresponding valid regions. Separately, record accuracy against the actual answers and macro F1, the mean of the per-class F1 scores. If the error is small but accuracy is low, we need to ask whether the relation preserved by the architecture was enough to find the answer.

When building a heartbeat detector, try marking the answers by hand on two recordings whose starting points differ. The parts that need designing become visible. The filters that read the same waveform can be shared. The time to be marked has to be kept to the end. If the connections between sensors change the answer, they have to be read before taking the total. Even with the architecture settled this way, many learnable solutions remain. The next article looks at which of them gets chosen, from the perspectives of the objective, the update process and earlier learning.

[^geo]: Bronstein et al., [Geometric Deep Learning](https://arxiv.org/abs/2104.13478), 2021.
[^group]: Cohen & Welling, [Group Equivariant Convolutional Networks](https://proceedings.mlr.press/v48/cohenc16.html), 2016.
[^sets]: Zaheer et al., [Deep Sets](https://papers.neurips.cc/paper/2017/hash/f22e4747da1aa27e363d86d40ff442fe-Abstract.html), 2017.
[^graph]: Battaglia et al., [Relational inductive biases, deep learning, and graph networks](https://arxiv.org/abs/1806.01261), 2018.
[^attention]: Vaswani et al., [Attention Is All You Need](https://proceedings.neurips.cc/paper/2017/hash/3f5ee243547dee91fbd053c1c4a845aa-Abstract.html), 2017.
