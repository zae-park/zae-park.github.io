# Inductive Bias series: editorial implementation

Owner approved the independent introduction (#18) and a two-part in-depth series (#19 is part 1/2; part 2/2 is not submitted yet). The independent editorial intake review found both Submission v4 packages schema-valid, source/decision/idea links resolved, all core ideas mapped to mechanisms. No draft, visual implementation, or measured training result exists yet. This is an implementation request, not production approval.

## Active task — #18 introduction
- [Issue #18](https://github.com/zae-park/zae-park.github.io/issues/18). Preserve its approved six Figure concepts and verified example values. Keep prose explanatory and approachable with enough examples, not a compressed specification.
- Keep the opening question about the same training error and different unseen predictions (f(x)=x vs g(x)=x+0.5x(x−1)(x−2)); explain inductive bias through the hypothesis-selection problem. Scope resolution R1 (supersedes the earlier omission in 2482e13). In the current Codex conversation the owner explicitly requested the following under “추가 서술 요청” in the #18/#19 assignment immediately preceding the request for corrections. This is a transcript excerpt, not a separate public Issue comment. Retain the brief comparison between the opening question and the three points, without an extra figure.

> 개론 초반에 Induction이라는 용어와 수학적 귀납법(Mathematical Induction)의 관계를 설명해 주세요.
>
> 수학적 귀납법은 기초 단계와 귀납 단계를 통해 일반적인 명제를 증명하는 방법인 반면, 머신러닝에서는 유한한 관측 데이터로부터 미관측 데이터에 대한 일반화를 시도한다는 차이를 설명해 주세요.
>
> 이러한 차이에서 학습 데이터만으로 일반화가 결정될 수 있는지에 대한 질문을 던지고, 기존 선형 함수와 다항 함수의 비교 예시로 자연스럽게 연결해 주세요.

- Preserve Figure 1 range, Figure 5 exact synthetic SVM boundary/margin, and Figure 6 no fabricated curves or measured values. Explain max-margin convergence under the paper's specific linear separable unregularized GD conditions. Distinguish analytical toy calculations, published results, unexecuted proposed experiments and actual measured results.

## Next task — #19 architectural in-depth 1/2 (queued, not active)
- [Issue #19](https://github.com/zae-park/zae-park.github.io/issues/19). After #18 is returned to REVIEW and independently accepted, activate this task through the handoff protocol; do not claim both simultaneously. Retain the eight proposed Figure concepts and use the introduction as a reference instead of repeating the full definition.
- First distinguish the origin map (architecture, objective, implicit optimization, learned bias) from restriction/preference. Then motivate locality, sharing, symmetry, relations, sequential and compositional assumptions through concrete examples before equations and papers. The taxonomy is pedagogical and overlapping, not a universal exclusive classification. Preserve 15→9→3 weights (5 inputs, 3 outputs; single channel, valid stride 1, bias omitted), and explain why this toy instance differs from the introduction's 24→12→3, or cross-reference it clearly without treating them as inconsistent.
- Develop G-CNN spatial rotation and orientation-channel permutation, Deep Sets exact calculation and distinction of sets vs multisets (repeated-element count example), graph adjacency vs node labels, and self-attention score vs row-softmax weight matrix. Clearly distinguish fixed positional information/mask from arbitrary permutation, and define held-out distribution vs transformations used for augmentation. No invented performance or sample-efficiency curves. Preserve approved designs, record any needed substantive change rather than silently replacing designs.

## Implementation and acceptance
Read AGENTS.md, context-handoff, research-post, plan-post, write-post, design-figure, create-figures, review-post and publish-post skills and the current editorial policies. Use the submission evidence/primary papers; make prose continuous and substantial, with worked examples, formulas (symbols defined), distinction of claims and limitations, and natural conclusion. Explain technical labels when first introduced. Follow version-wording and inline-code conventions. Figure visuals should convey actual data, parameters, relations and transformations, not just generic boxes. No unrelated post, theme, portfolio, viewer or shared engine changes. Any required reusable improvement is explicitly reported.

Keep new articles in source/_drafts on dev only. For each article inspect all Figure and integrated page renders at desktop/mobile widths (720/350/320px inline), light/dark themes, arrows, fonts, label clearance, zoom/pan/close and reading continuity. Save reproducible generation inputs, assets, actual captures, source/claim mapping and test/build evidence. Run applicable checks and preview build, push dev using a non-force update, verify exact Actions run and preview URL, record result, return CURRENT to REVIEW for independent review. Do not promote to main, mark independent PASS, or start a different active task without acceptance. No additional launch implied by this READY record.
