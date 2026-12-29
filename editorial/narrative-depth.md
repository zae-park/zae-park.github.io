# Narrative depth and continuity

The article should let a reader follow the researcher's reasoning, not read a compressed API specification. This is project-neutral. Use the owner's actual experience only when supported; otherwise frame the scenario as an example.

## Before
같은 ECG를 사용하더라도 박동 분류와 구간 분할, 잡음 제거에서 모델에 전달할 데이터는 다르다. 원본 파일을 읽는 코드까지 실험마다 복제할 필요는 없다.

## After
하나의 ECG 데이터로도 심박 검출 및 분류, Segmentation, Denoising 등 다양한 연구를 진행할 수 있다. 같은 데이터를 사용하더라도 연구 목적에 따라 모델에 입력하는 데이터와 Label의 형태는 상당히 달라진다.

예를 들어 심박 분류에서는 일정 길이로 잘라낸 신호와 해당 구간을 대표하는 Class를 쌍으로 구성한다. 반면 Segmentation에서는 각 시점에 대응하는 Mask 또는 Class Mask가 필요하므로 신호의 구간을 변경할 때 Label에도 같은 처리를 적용해야 한다. Denoising에서는 가능한 경우 깨끗한 신호에 실제 획득 상황을 고려한 잡음을 추가해 입력과 목표를 구성한다. 잡음 강도를 조건으로 제공하거나 SNR을 평가에 활용하는 실험도 가능하다.

그런데 연구마다 원본을 읽고 전처리하고 Dataset을 만드는 과정까지 다시 구현해야 할까? 필터링과 정규화처럼 공유할 수 있는 연산과 연구마다 달라지는 데이터 구성 방식을 분리하면, 중복 구현을 줄이는 동시에 실험 간 전처리 조건을 명시적으로 비교할 수 있다.

## Acceptance
The example illustrates progression, not a mandatory template or claim of historical motivation. Preserve technical nuance, explain consequences and alternatives, avoid padding and mechanical headings. Figures support the argument; they do not dictate the prose.

## Iterative completion and natural closure
A rewrite is not complete merely because every file was edited once. Read each full article again in order, without relying on its figures or code as substitutes for prose. On the first pass, trace every major decision from the concrete problem through alternatives, implementation, example and consequences. On the second pass, read section transitions and the final substantive paragraphs: remove duplicated introductions, unsupported jumps, unmotivated code, dangling questions and generic series teasers. Fix identified defects and reread the affected surrounding text. End when the reader's question has been answered with an interpretable technical consequence; link to the next post only where the current reasoning genuinely leads there. Record unresolved evidence or rendering gaps separately. Owner-requested expansion is a depth target, not a maximum or a reason to pad. Do not mark editorial acceptance from a single edit, word count, or CI alone.

## Series continuity and detailed read-through
Read neighboring endings and beginnings together, then the entire series in order. Identify the concrete input, output, intermediate artifact or unanswered research decision that carries across each boundary; when a new example uses a different domain or dimensions, explain why and distinguish illustrative configurations from actual experiments. Where a later article consumes earlier outputs, explicitly describe the handoff, including relevant shape, coordinate, metric or execution assumptions. Avoid repeating the end of one article verbatim at the beginning of the next or adding automatic teasers. End the final article by resolving the central question of the series, without introducing unrelated work. Record each boundary and source-backed correction in the review ledger, and reread affected paragraphs before submission.

## Calibration after a successful depth revision
When a reader finds the first rewrite thin, do not merely append sentences or technical fields. For example, an article about sharing project knowledge between tools can first contrast independent conversations with a common record, then compare different access paths, explain the shared request semantics, distinguish read/proposal/approval from identity, and carry a lost-response scenario through recovery and limitations. An article about session continuation can start with the limits of a summary and search, distinguish current state and mandatory rules from optional history, explain consistent assembly and budget trade-offs, then show recovery from changed state and how a stored reference differs from stored content. These are illustrative patterns, not required topics or invented project history. Depth comes from answering the next natural reader question; the reader should be able to explain both the design and why a simpler alternative fails. Use a section-by-section depth ledger before/after, prose-only length as a diagnostic, not a pass condition, and re-audit Figures after significant prose expansion. Preserve public-safe scope and avoid operational specifications where the owner's article aims to explain design.
