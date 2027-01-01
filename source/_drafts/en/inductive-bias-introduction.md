---
title: "Inductive Bias: What Does a Model Assume Before It Learns?"
lang: en
translation_key: inductive-bias-introduction
date: 2026-12-30 09:00:00
tags: [Inductive Bias, Machine Learning, Generalization]
categories: AI Research
mathjax: true
interactive_figures: [cubic-family]
summary: Starting from two functions that pass exactly through the same three points, this article looks at how weight sharing in convolution and gradient descent change predictions on unseen inputs.
---

You train two models, and both reach zero training error. Will they give the same answer on an input neither has seen? If they disagree, which one should you trust?

## Where do we go after three points?

Suppose the outputs for inputs 0, 1 and 2 were 0, 1 and 2. What would you expect for input 4? The natural answer is 4. Returning the input unchanged explains every value seen so far. Now feed the same inputs to these two functions.

$$
\begin{aligned}
f(x)&=x,\\
g_a(x)&=x+a\,x(x-1)(x-2).
\end{aligned}
$$

Start with $a=0.5$. The second expression looks complicated, but the added term does something simple. When $x$ is 0, 1 or 2, one of its three factors is always 0, so the two functions agree exactly at the three points. Substitute 4, however, and the added term alone is $0.5\times4\times3\times2=12$. Both functions explain the same data, yet one predicts 4 and the other predicts 16.

![A line and a cubic pass through three observations, then separate in the shaded region and reach 4 and 16 at input 4.](/diagrams/inductive-bias/fit-en.svg)

**[Figure 1] Extrapolation by two functions with identical observations** — If a slider is shown, use it to change the coefficient $a$. The mean squared error (MSE) of both functions at the three observations stays at 0, while their predictions in the shaded region change. At the default $a=0.5$, the predictions for input 4 are 4 and 16. These values are computed from the formulas; no correct answer was given for this input.

At input 4, $g_a(4)=4+24a$. Set the coefficient to 0 and the orange curve coincides with the blue line; at $-0.1$ the prediction drops to 1.6. The two functions still agree at the three observations.

Is this only a problem because we are extrapolating beyond the observed range? Go back to the default value. Even inside the range, at $x=0.5$, $f$ returns 0.5 and $g_{0.5}$ returns 0.6875. And the three observations are unaffected if $a$ is replaced by any other real number. Even the way we fill in the space between the points leaves infinitely many options.

Collecting more answers would separate the two candidates we have now. Adding $(4,4)$, for example, eliminates $g_{0.5}$. But then we can multiply $x(x-1)(x-2)(x-4)$ by any coefficient and add it to the line. As long as the candidate functions are unrestricted, collecting finitely many more points leaves us with the same question.

## Which functions should remain as candidates?

A single rule that the learner could return as its answer is called a hypothesis, and the set of candidates is the hypothesis space $\mathcal H$. If 4 felt like the natural choice, you used the assumption that the constant rate of change seen so far would continue. **The assumptions a learner uses to go from observed cases to unobserved ones** are called inductive bias.[^mitchell]

The word bias can make this sound like an error to be removed. The question here is whether there is a reason to choose one rule ahead of another. For situations where several consistent hypotheses remain, Mitchell distinguished what representations a learner can use from which hypothesis it moves toward within them. The same distinction shows up when we write training code.

Let the $n$ observed inputs and answers be $(x_i,y_i)$. Squaring the differences between the predictions of a candidate $h$ and the answers, then averaging, gives the mean squared error. This cost, computed on the observed sample, is called the empirical risk. Empirical risk minimization (ERM) looks for the hypothesis that makes it smallest.

$$
\begin{gathered}
\widehat R(h)=\frac1n\sum_{i=1}^n(h(x_i)-y_i)^2,\\
\hat h\in\arg\min_{h\in\mathcal H}\widehat R(h).
\end{gathered}
$$

In the first example, both functions have a mean squared error of 0. That is why the formula uses $\in$ rather than an equals sign: the minimizers may form a set. How does shrinking the set of candidates differ from ranking the candidates within it?

To impose a **restriction**, allow only the form $h(x)=mx+b$ from the start. The first two points alone determine $b=0$ and $m=1$, and the third point agrees. In exchange, even if evidence later shows that a curve is needed, this model can only draw straight lines.

To impose a **preference**, allow curves as well but decide which of several similarly good fits to favor. For example, among candidates with the same error on the observations, we could choose the polynomial with the smaller coefficients. When new data arrives, curves are still available.

Compare just the cases $a=0$ and $a=0.5$ from Figure 1. Listing coefficients in the order $1,x,x^2,x^3$, $f$ is $(0,1,0,0)$ and $g_{0.5}$ is $(0,2,-1.5,0.5)$. The sums of the squared components of the coefficient vector $\theta$ are 1 and 6.5. So far, the line has the advantage.

The widely used L2 regularization puts this criterion directly into the training objective. A positive $\lambda$ multiplying the sum of squares sets the balance between error and coefficient size.

$$
\min_\theta\ \widehat R(h_\theta)+\lambda\|\theta\|_2^2.
$$

This expression does more than break ties. If the coefficients become sufficiently smaller, it accepts a slightly larger error. Nor is the line guaranteed to win when we compare every function that passes exactly through the three points. Set $a=-0.1$ in Figure 1 and the coefficients become $(0,0.8,0.3,-0.1)$, with a sum of squares of 0.74.

![All three functions have zero training error. A linear restriction allows only f. Among the candidates' squared coefficient sums of 1, 0.74 and 6.5, the function with coefficient −0.1 has the smallest and predicts 1.6 at input 4.](/diagrams/inductive-bias/space-en.svg)

**[Figure 2] Why do the same three points lead to both 4 and 1.6?** — The black points in each row are the same training data. The point at the far right is the prediction at input 4. If only lines are allowed, only the first row remains. If all three candidates are allowed and we pick the one with the smallest sum of squared coefficients, the second row remains. Its prediction is $4+24(-0.1)=1.6$.

This result holds only among these three candidates. We have not solved the regularized objective over all polynomials. A choice is already built into what we call simple: the coefficient size of the same function changes if we change the units of the input or the polynomial basis.

Restriction and preference describe **how a bias operates**. We can also ask **where it came from**. When we chose a model that could only represent lines, the architecture restricted the hypothesis space. When we allowed curves and penalized the sum of squared coefficients, we stated the preference in the objective. As we will see later, a preference does not have to come from the objective.

Could we find a preference that always works well, then? If all possible target functions are treated equally, then for every function that supports one prediction on an unseen input, we can think of another that supports a different prediction. For example, assign equal probability to every possible binary classification rule on a finite input set. Each rule that fits all the observations has a partner that differs only by flipping 0 and 1 at one unobserved input. Whichever we choose, the chance of being right on that input is one half. The limits on comparing learning algorithms that Wolpert analyzed also depend on the conditions under which such averages are taken.[^nfl] If we know which rules occur more often in real sensor signals, the situation changes.

## If a model learns a waveform once, will it recognize it elsewhere?

Suppose we want to find one short peak in a signal of length 128. During training it mostly appeared near the beginning, but in a new signal it appears near the end. If the only difference is the time at which the signal was cropped, we would like to reuse the detector learned at the front. How should we connect the network so that this assumption is built in?

### Looking only at nearby values, and using the same rule

Take a single layer that turns six inputs into four outputs. There is one channel, and we omit the intercept and the activation function. In a fully connected layer of a multilayer perceptron (MLP), each output can draw on all six values. Every connection has its own weight, so $6\times4=24$ values are learned.

Now assume that three values (left, center and right) are enough to judge the shape of a peak. The first output looks at inputs 1–3, the next at 2–4. Moving one step at a time without padding the ends, the last window covers 4–6. In a locally connected layer, which learns separate weights for every window, the number of independent weights drops to $3\times4=12$.

![In a fully connected MLP layer, a locally connected layer and a convolution layer that link 6 inputs to 4 outputs, there are 24, 12 and 3 independent weights.](/diagrams/inductive-bias/weights.svg)

**[Figure 3] Removing connections, then sharing weights** — The left panel is one MLP layer. The center and right panels both have 12 connections, but in the convolution layer on the right, lines of the same color share one weight. Lines that cross without a dot are not connected.

Suppose the first window in the center panel learned $(-1,2,-1)$. For the input $(1,4,1)$ the output is $-1+8-1=6$. Another window can see the same three values and produce something completely different, because each window has independent coefficients. Locality alone gives no reason for a rule learned at the front to be used at the back.

In the convolution layer of a Convolutional Neural Network (CNN), the four windows use the same three weights. The 12 connections are unchanged, but only three values are learned. Any window that meets $(1,4,1)$ outputs 6. When examples near the front update a coefficient, the coefficient used near the back changes with it. This sharing can help when the training data has few examples near the back.

What if the six values came from different kinds of sensors instead? The physical meaning of a neighboring sensor then depends on the order in which the channels were listed, and there is little justification for applying the same three coefficients everywhere. If each position needs its own calibration, that is a reason to consider local connections; if combinations of distant sensors matter, that is a reason to consider wider ones.

### When the input moves, what should stay the same?

Return to the signal of length 128. If the center of the peak moves from 30 to 90, should the detection also move by 60 steps? For segmentation, where we mark the interval in which the event occurred, it should. For classification, where we only ask whether the recording contains an event, the answer is still yes.

![For a synthetic waveform whose center moves from 30 to 90, the segmentation mask moves with it while the overall classification remains that an event is present.](/diagrams/inductive-bias/shift-en.svg)

**[Figure 4] If the peak moves, does the answer move too?** — Each column asks two questions of the same signal. The green mask, which answers “Where is it?”, has its center move from 30 to 90. The answer to “Is it there?” is the same in both columns. Each time axis runs from 0 to 127.

Write the operation that shifts a signal $x$ by $\tau$ steps as $(T_\tau x)[t]=x[t-\tau]$. The property that the output moves along with the input is equivariance. To see why a convolution $C_w$ with stride 1 has this property, note that it uses the same weight $w[k]$ for each relative position $k$ in the kernel.[^cohen]

$$
\begin{aligned}
C_w(T_\tau x)[t]
&=\sum_k w[k]x[t-k-\tau]\\
&=C_w(x)[t-\tau]\\
&=(T_\tau C_w(x))[t].
\end{aligned}
$$

Here we wrote ${x[t-k]}$, following the mathematical convention for convolution. The cross-correlation used in deep learning, which appears in the follow-up article, reverses the sign of the relative position, as in ${x[j+k]}$. Flipping the kernel about the same position converts one notation into the other. Both operations use the same weights at every position, so under the same boundary conditions the argument for translation equivariance is also the same.

If the coefficients depended on the output position, as in $w[t,k]$, then $w[t,k]$ and $w[t-\tau,k]$ could differ where the last two lines are connected. This is why we looked at weight sharing separately.

For classification we may want invariance, $F(T_\tau x)=F(x)$. If the values in a feature map only change position, for example, taking the largest value over the whole map gives the same result. This global max pooling discards the information about where. In a problem that asks when an event occurred, that information is the answer itself.

These equalities come with boundary conditions. For infinite signals or circular shifts, the indices carry over directly. If the peak is cut off by a fixed-length window, or if we compute with a stride of two, there is no guarantee that a one-step shift yields the same features. In the figure, both peaks lie well inside the window.

### Is this data whose order can change?

Shifting a signal along the time axis is different from shuffling its time steps. Read a waveform that rises sharply and falls slowly in reverse, and the same values can represent a different event. A recurrent neural network (RNN) computes the next state from the previous state and the current value, so values seen earlier affect later computation.

In self-attention without positional information or a mask, by contrast, each input compares itself with the content of the others to decide how much information to take from each. Permuting the input rows rearranges what they are compared with, so the output rows are permuted in the same way. Averaging everything at this point makes two differently ordered signals indistinguishable. This is one way to see why Transformers add positional information, or use a causal mask that hides the future to limit what can be referenced.[^attention] The model's name alone does not tell us which transformations should be allowed.

So far we have changed the connections to narrow the rules a model can represent. What happens when many solutions with the same architecture classify the same data perfectly? Even if the objective does not say which to choose, a preference can arise from the way the weights are updated.

## The score is perfect, so why does training continue?

Even when classification accuracy on the training data is 100%, the logistic loss used for training can still be greater than 0. This time, fix the architecture to a linear classifier and remove any penalty on the size of the weights. If a single line separates the training data perfectly, will we get the same classifier wherever we stop?

First take two inputs, $-1$ and $1$, whose answers are also $-1$ and $1$. The prediction is the sign of $wx$. Both points are correct whether $w$ is 1 or 10. But the score multiplied by the answer $y$, $ywx$, is 1 in one case and 10 in the other. The logistic loss keeps decreasing as this score grows.

$$
\begin{gathered}
L(w)=2\log(1+e^{-w}),\\
L'(w)=\frac{-2}{1+e^w}.
\end{gathered}
$$

The derivative is negative at every finite $w$. Gradient descent moves by subtracting the gradient of the loss, so it keeps increasing $w$ even after both points are correct. In this example only the size changes; once $w$ is positive, its direction stays the same. To see what a change of direction means, we need one more axis.

### The difference between two lines that separate equally well

On the plane, give negative labels to $(-1,0),(-2,1),(-2,-1)$ on the left and positive labels to $(1,0),(2,1),(2,-1)$ on the right. Splitting at $x_1=0$ gets all six points right. So does the tilted boundary $x_1-0.5x_2=0$. But for the new input $(0.2,1)$, the first predicts positive and the second predicts negative.

![A vertical and a tilted boundary separate the same six points with margins of 1 and about 0.89. Their predictions for a new input are positive and negative.](/diagrams/inductive-bias/margin-en.svg)

**[Figure 5] Where two classifiers that get all six points right disagree** — In both panels the origin is at the center, the horizontal axis is $x_1$ and the vertical axis is $x_2$, at the same scale. Solid lines are decision boundaries; dotted lines are parallel to them and pass through the nearest training points. The green segment is the shortest distance from $(1,0)$ to the boundary. The hollow diamond lies to the right of the boundary in the left panel and to the left of it in the right panel. Its decision scores are $0.2$ and $0.2-0.5=-0.3$. We do not yet know which prediction is correct.

The distance from the boundary to the nearest training point is called the geometric margin. Write $w$ for the normal vector of a boundary through the origin, and $x_i,y_i$ for each point and its label. When the points are separated correctly, this distance is:

$$
\gamma(w)=\min_i\frac{y_i w^\top x_i}{\|w\|_2}.
$$

For the tilted line, the distance to $(1,0)$ is $1/\sqrt{1.25}$, which is less than 1. Meanwhile the closest points of the two classes, $(-1,0)$ and $(1,0)$, are 2 apart. A line passing between them cannot be more than 1 away from both. The vertical line attains this upper bound.

Multiplying the weights by a positive number leaves the boundary unchanged, so we can scale them until the smallest correct score is 1. The margin is then $1/\|w\|_2$, and maximizing it amounts to solving the following problem. This is the hard-margin support vector machine (SVM) without an intercept that we use here.

$$
\begin{gathered}
w_*=\arg\min_w \tfrac12\|w\|_2^2,\\
y_iw^\top x_i\ge1\quad(\forall i).
\end{gathered}
$$

In the figure, the constraint from $(1,0)$ alone gives $w_1\ge1$. Since $w_*=(1,0)$ satisfies the remaining constraints and has length exactly 1, it is optimal. By the same reasoning, $w_*=1$ in the earlier one-dimensional example.

### Even when training never mentions the margin

We gave no such constraint to gradient descent on the logistic loss. Yet points that are easy to classify and points near the boundary affect the later stages of training differently. Let the score be $z_i=y_iw^\top x_i$ and differentiate the total loss to see what each point contributes.

$$
\begin{aligned}
L(w)&=\sum_i\log(1+\exp(-z_i)),\\
-\nabla L(w)&=\sum_i\frac{y_ix_i}{1+\exp(z_i)}.
\end{aligned}
$$

The smaller the score $z_i$, the larger the scalar coefficient $1/(1+\exp(z_i))$. But what each point adds to the update is this coefficient times the vector $y_ix_i$. If the input vectors have the same length, the lower-scoring point contributes more; if their lengths differ, the coefficients alone cannot be compared. Direction matters too, since opposing components cancel when added. This formula shows why points near the boundary matter late in training, but it does not prove what the final direction will be.

A result by Soudry et al. says something more specific about that direction. Consider data strictly separated by a linear boundary through the origin, and full-batch gradient descent with a sufficiently small fixed learning rate on the logistic loss above, with no separate regularization term. As the number of iterations $t$ grows, the size of the weights diverges, but their normalized direction converges to that of the L2 maximum-margin solution.[^soudry]

$$
\frac{w_t}{\|w_t\|_2}\longrightarrow
\frac{w_*}{\|w_*\|_2}.
$$

When a training procedure prefers particular solutions even though the objective states no such criterion, we call it implicit optimization bias. Training accuracy may already be 100%, but if the direction changes, predictions on new inputs can change. If training started in the optimal direction, only the size may change. The result does not carry over directly when the data is not separable or the optimization method is different. Which solution is preferred also depends on how movement in each direction is measured.[^geometry]

Unlike the L2 penalty we saw earlier, this preference came from the optimization process. Can there be a preference even before training begins? Suppose we initialize a peak detector with filters pretrained to restore damaged waveforms from other recordings. Before the first update on the new task, those filters may already respond to shapes learned earlier. We can call this influence learned bias.

## Testing the assumption that less data is enough

Back to the peak detector. With shared weights, it seems likely to find peaks in unfamiliar positions even from a few examples. Suppose we tested this by randomly shuffling and splitting all the data, then training each model once. What would we learn? If waveforms at similar positions are mixed into both training and evaluation, it is hard to tell whether the model memorized familiar positions or applied the same rule at new ones.

Let us design an experiment that decides whether a signal of length 128 contains a peak. Negative signals contain only background noise; positive signals have one peak added. During training, the peak center is drawn uniformly from 20–49. “A signal never seen before” can now mean two things.

For **in-distribution (ID) evaluation**, we generate new signals with the same probabilistic rules used in training. Even if the model saw a peak centered at 42 during training, drawing the noise and amplitude again produces a new waveform. This evaluation asks whether the model recognizes new cases within a familiar range of positions. But a model that only looks around 20–49 can also do well on this test.

For **out-of-distribution (OOD) evaluation**, we change one of the rules that generate the data. Here the center of the positive signals is drawn uniformly from 80–109. If the peak appears at 90, a model that only looks near the front misses the evidence. A model that applies the same detection rule across the whole signal and aggregates the results regardless of position can use it. The correct answer, that a peak is present, does not change with its position.

Both evaluation sets are generated independently of the training data, with matching distributions of background noise and amplitude and the same proportion of positives. The position of the peak is the only thing this comparison is meant to change.

![A plan that applies one model, trained with centers 20–49 on a 0–127 time axis, to independent ID signals (20–49) and OOD signals (80–109).](/diagrams/inductive-bias/plan-en.svg)

**[Figure 6] A plan for evaluating the same model over two position ranges** — We compare models that use each of the three layers in Figure 3. The shading is the range from which the peak centers of positive signals are drawn. The waveforms are synthetic examples that show the difference in position. The learned weights are used unchanged for both ID and OOD evaluation.

For example, train a CNN once on 500 samples, freeze its weights and evaluate both sets. If it does well on ID but frequently misses positive signals only on OOD, we can suspect that the model relied on familiar positions. If performance is low on both, we should first check whether it can distinguish the peak at all. And doing well on both does not mean it will generalize to a different kind of noise or a different sensor. Position is the only change tested here.

Comparing full and local connections lets us examine how important it is to see distant inputs at once. Comparing the locally connected and convolution layers isolates the effect of weight sharing more narrowly. All three models use the same aggregation for classification. We increase the training sample size through 100, 500, 2,000 and 10,000, and give the models the same samples for the same seed.

The basic comparison repeats every combination of 3 models and 4 sample sizes with 10 random seeds. That is 120 training runs, and since each trained model is applied once to each of the two fixed evaluation sets, 240 evaluations. This plan excludes additional comparisons, and no performance has been measured yet.

On each evaluation set, we record accuracy along with macro F1, the arithmetic mean of the per-class F1 scores. To judge the influence of a lucky initialization, we need to report the results for each seed, their variance and confidence intervals for the mean differences, in addition to the average for each model. To compare **sample efficiency**, we also need to see how many examples were required to reach a performance level fixed in advance. If a model does not reach the target within the four sizes, we report it as not reached rather than inventing a number.

As Figure 3 showed, however, changing the connections also changes the number of weights to learn. That is why we keep separate comparisons for matched parameter counts and matched compute. Data augmentation that shifts signals to create more training examples is also a separate condition. If augmentation shows the model the evaluation positions in advance, the question about positions never seen before disappears.

Finally, change the labeling rule to a task that is positive **only when the peak is near the front**. We can evaluate it by placing an identical peak in two positions and giving them different labels. A classifier that has removed positional information completely gives both inputs the same answer, so it cannot get both right. This conclusion assumes exact translation invariance. A real CNN can pick up positional cues from the boundaries, so its performance has to be measured separately.

If you looked at the first three points and chose 4, you were relying on the assumption that the rate of change would hold. With waveforms, we had to decide first whether the meaning of the same shape depends on its position. When choosing a model, why not begin by constructing a pair of inputs? Shift or reorder one of them, then ask whether the correct answer should change too. Only with that answer can we judge which connections to share and which information to keep to the end.

[Part 1 of the follow-up](../../31/architectural-inductive-bias/) applies this question to rotating images, unordered sets and graphs. After that, I plan to look at how the training procedure and prior experience change a model's preferences even when the architecture is fixed.

[^mitchell]: Tom M. Mitchell, [The Need for Biases in Learning Generalizations](https://www.cs.cmu.edu/~tom/pubs/NeedForBias_1980.pdf), 1980.
[^nfl]: David H. Wolpert, [The Lack of a Priori Distinctions Between Learning Algorithms](https://doi.org/10.1162/NECO.1996.8.7.1341), 1996.
[^cohen]: Taco Cohen, Max Welling, [Group Equivariant Convolutional Networks](https://proceedings.mlr.press/v48/cohenc16.html), 2016, §2–6.
[^attention]: Ashish Vaswani et al., [Attention Is All You Need](https://proceedings.neurips.cc/paper/2017/hash/3f5ee243547dee91fbd053c1c4a845aa-Abstract.html), 2017, §3.2, §3.5.
[^soudry]: Daniel Soudry et al., [The Implicit Bias of Gradient Descent on Separable Data](https://jmlr.org/papers/v19/18-188.html), 2018, Theorem 3.
[^geometry]: Suriya Gunasekar et al., [Characterizing Implicit Bias in Terms of Optimization Geometry](https://proceedings.mlr.press/v80/gunasekar18a.html), 2018.
