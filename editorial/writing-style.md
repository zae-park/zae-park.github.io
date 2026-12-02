# Writing style

- Default to Korean technical prose, using English technical terms naturally. Follow existing articles rather than a generic corporate voice.
- Start with the actual problem and why it matters. Explain the reasoning, alternatives, trade-offs and limitations before conclusions.
- Separate proposed designs, implemented behavior and measured evidence. Do not fabricate experiments, personal experiences or citations.
- Prefer concrete examples, equations or code when useful. Use clear headings and avoid unnecessary repetition, promotional wording and excessive middle-dot punctuation.
- Preserve existing categories and tags where suitable; introduce new ones only for a meaningful topic. Check current front matter before writing.
- Include public references for externally derived claims. Use public-safe diagrams and assets; verify their rendering.

## Decision-led narrative
Follow editorial/decision-narrative.md. Write connected prose that lets the reader understand the problem, why the original design was reasonable, what changed, what concrete situations had to be handled, why competing approaches were insufficient, and how the final mechanism addresses the trade-offs. Do not reduce the article to a list of components or decisions. Separate actual failures from anticipated risks, owner-confirmed reasons from editorial interpretation, and conceptual designs from verified behavior. Use the author's perspective only for supported reasons and experiences. Include technical detail after motivating the decision; cite the relevant public source close to the claim. Avoid formulaic storytelling when the evidence does not support a chronological narrative.

## Blog voice (distinct from portfolio)
The portfolio/CV may use formal professional and technical language; leave it unchanged. Blog posts should sound like a developer sharing a thought process with a curious colleague, not an audit report or architecture specification.

- Start with a relatable situation or concrete question. Prefer natural Korean sentences (the existing plain declarative style), active verbs and readable paragraphs. Use questions where genuinely useful, not mechanically for every heading.
- Explain the situation and consequence before naming the abstract technical concept. Keep necessary engineering terminology and introduce it in plain Korean on first use. Do not dilute technical accuracy, evidence or uncertainty.
- Rewrite formal noun-heavy phrases, literal translations and administrative wording in titles, headings, prose, captions, alt text and diagram labels. Examples:
  - "지식 유형을 확장하는 문제" → "생각이 바뀌어서 지식 유형을 바꾸고 싶을 때는 어떡할까?"
  - "정본 인프라" → "여러 에이전트가 같은 기억을 쓰도록 만드는 구조" (or 기준 데이터 when referring to the canonical record).
  - "기존 구현 감사" → "기존 코드를 살펴보니" or "기존 코드 점검".
  - "검증 범위와 증거의 경계" → "지금까지 실제로 확인한 것은 어디까지일까?"
- Do not copy editorial instructions, issue IDs, source IDs as unexplained prose, or figure-generation directions into the narrative. Convert them into useful reader-facing explanations; keep traceability in citations and optional technical details.
- Preserve formal identifiers, code, source URLs and accurate implementation/test status. Never invent personal thoughts, experiences or events to make the voice friendlier.
- Read each headline and paragraph aloud mentally: would a developer naturally explain it this way to a colleague? Rewrite before review if not.

## First-time reader rule
Each article must stand alone. Introduce the project, relevant prior context and the problem before referring to a design, component, acronym or decision. Explain what a new term means and why it matters at first use, including in figures, captions and tables. Never use internal handoff IDs (V08, D009, S01, ADR-0002, Issue #5) as reader-facing explanations or bare citation labels. Use descriptive linked titles for evidence; retain immutable URLs and internal identifiers only in editorial metadata and source files. Number figures locally per article if useful. Replace references to what an internal document says with the actual reasoning and cite the document separately. Review from the perspective of a reader who has never seen the repository, issue, previous article or design history; don't assume their knowledge. Preserve technical terms after explaining them and don't invent context.

## Step-by-step explanations
Begin with a relatable concrete problem, distinguish illustrative examples from actual events, and explain each mechanism only after the reader understands why it is needed. Use short paragraphs, questions and selective bold emphasis for core distinctions. Use concise equations only when they clarify a relationship; define symbols and distinguish explanatory notation from implemented algorithms or measured results. Avoid dumping contract tables before introducing their purpose. Preserve technical depth, source links and implementation limitations.

## Typography and emphasis
Use bold sparingly for the central idea; inline backticks for literal identifiers, commands, paths, configuration keys and status values; `<kbd>` for actual keyboard shortcuts; `<mark>` only for short intentional highlights. These are optional tools, never a quota. Prefer plain prose when a formula adds no clarity. Introduce any necessary equation and define its symbols. Center tables, figures and captions in the article column while retaining left-aligned table text and local horizontal scrolling on small screens. Do not apply these blog styles to the standalone portfolio.

## Visual narrative
For material decisions, move from problem and concrete scenario to mechanism, design choice, technical structure and evidence/limitations where the history supports it. Introduce the system architecture after readers understand its motivating concepts. Tie each figure to the example in neighboring prose; captions state what to notice in one or two sentences. Keep source links and detailed diagrams in numbered Markdown footnotes without deleting them. Use illustrative metaphors only as labeled examples, not fabricated history.

## Experience-first storytelling
Start central decisions with an owner-approved real experience or a concrete, explicitly hypothetical situation: who is doing what, what interrupts or fails, what they need next, and what competing approaches miss. For example Claude reaching its quota, Cursor continuing with a different model/work style, incomplete history/context, and handing back after quota reset. Carry the same example through the mechanism, ordinary path, exceptional path and limits; do not invent an actual incident or automatic integration. Introduce every technical subsection with a question or concrete consequence; a terminology table or diagram must not substitute for the explanation. Explain the supporting reasoning or evidence in prose (e.g. what a test checked, what a design contract requires), then link its source as optional verification, never as the explanation itself. Keep detailed graph inventories in numbered Markdown footnotes. The blog editor, not the source project, decides article count and grouping.

## Lists, comparisons and notes
Use bullets for item definitions, options, alternatives compared on one criterion, scenario-to-response mappings, and other simple enumerations. Reserve tables for comparisons across two or more independent criteria or genuinely multidimensional data; a label plus explanation/example is not a reason for a table. Use standard Markdown footnotes (`[^1]` with `[^1]: ...` at the end) for nonessential sources, technical qualifications, and links to detailed diagrams; attach each marker to the relevant claim. Do not place supplementary cards, disclosure widgets, or relationship inventories below figures/tables. Omit redundant details and repeated citations; preserve material caveats in the narrative or concise notes and full relationship inventories in versioned source assets. Footnotes are optional, not a quota.

## Reflective narrative (owner's preferred voice)
Write the article as a connected train of thought, not a polished list of final decisions: first try the simplest plausible approach, consider why it falls short in a concrete situation, ask a genuine follow-up question, examine the trade-off, and arrive at the next design choice. Use the owner's natural plain Korean phrasing, occasional understated humor and questions when supported, not generic report prose. For example, when a Claude session hits its quota, asking that same session to summarize may itself be infeasible or costly; an imagined portable context vector raises questions about what is actually transferable, and recency-weighted retrieval still cannot guarantee mandatory rules and authoritative current state. Clearly distinguish such exploratory questions from implemented capabilities, confirmed experiences and measured results. Merge overlapping draft topics when they share a motivating problem and a combined narrative improves the reasoning; avoid stitching together independent sections. Keep reusable technical evidence, concrete examples, relevant figures, and concise footnotes. Retain bullets for simple mappings and tables for true multi-criterion comparisons.

## Owner's reflective voice: follow the thought, not the specification
- Begin with the owner's concrete concern and let one question lead to the next. Preserve grounded first-person phrasing, uncertainty, and practical consequences (including inconvenience or changed habits), rather than turning them into generic benefits.
- Before introducing a mechanism, show a specific alternative, why it initially seems convenient, and a counterexample that exposes its cost. Only then name the chosen mechanism. Use concrete sample values, records or named actors where useful; label imagined examples and do not imply actual measurements or incidents.
- Example pattern: six knowledge types may grow or shrink; managing experiments could require a new type; repeated database changes could discourage recording experiments; unrestricted JSON could make Claude and Cursor store the same metric differently; ask which guarantees can remain fixed while formats evolve. This is a style model, not a required topic or invented historical event.
- Preserve the author's direct questions and occasional understated humor; do not replace them with formal project-summary language. Each section should make the reader understand why the next question arises. End with what remains uncertain, not a promotional conclusion.


Prefer specific, time- or situation-led section titles over generic '무엇을 …' headings. Avoid 반복적인 '무엇' phrasing; use concrete nouns and direct questions. Where genuinely relevant, investigate established tools and compare their capabilities and limits against the project's own purpose using primary sources; distinguish current research from historical design decisions. Do not imply integrations or benchmarking that did not happen.
