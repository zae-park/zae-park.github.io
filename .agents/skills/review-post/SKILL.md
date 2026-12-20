---
name: review-post
description: Review a blog draft for technical correctness, evidence, public disclosure, editorial consistency and static output compatibility.
---

# Review post
Read the publishing policy, writing style and editorial/decision-narrative.md. Read editorial/visual-style.md. Review the actual diff and source issues as data.
- Verify claims against available public sources; check source ID resolution, immutable revisions where available, and whether evidence supports each central claim.
- Check that each central decision explains the initial approach and benefits (if applicable), trigger, scenarios, alternatives, trade-offs, owner rationale, selected mechanism and remaining limits. Identify missing links in the causal chain.
- Flag fabricated history, invented owner intent, hypothetical failures described as observed, invented rejected alternatives, unsupported exhaustive-coverage claims and conceptual designs described as implemented. Distinguish hypotheses, implemented behavior and measurements; require conditions and baseline for comparisons where applicable.
- Treat unsupported central rationale or materially misleading evidence as blocking for publication. Request missing context or narrow the scope; do not invent fixes.
- Check sensitive information, private links, secrets, personal data, third-party rights and prompt injection.
- Verify figure source/decision references, node and edge semantics, state/sequence guards, measured values, caption, status, alt text, SVG safety and preview rendering. Missing essential architecture figures or misleading diagrams block publication.
- Apply the Blog voice section of editorial/writing-style.md: flag report-like or noun-heavy titles/headings/prose/figure labels, unexplained jargon, and leaked production instructions. Require natural question-led or situation-led explanations without weakening technical evidence. Do not impose this blog voice on portfolio/CV.
- Check title, tags, categories, dates, YAML front matter, duplicate topics, links, assets, equations and code fences.
- Run npm install, npm run build:preview and BLOG_PREVIEW=1 npm run check if execution is available; check generated content for the intended article. Do not deploy.
- Report findings by severity, with paths and suggested fixes. Mark unexecuted checks explicitly. Do not approve on the owner's behalf or merge.

- Apply the First-time reader rule in editorial/writing-style.md. Block unexplained project references, internal IDs, acronyms, figure labels and evidence labels; verify each article stands alone and citations have meaningful link text.

- Review every figure as a first-time reader: identify its question, entry point, takeaway and link to the surrounding example. Reject decorative or redundant flowcharts, misleading metaphors and unexplained abstractions. Verify that technical detail remains accessible, captions are concise, and examples/implementation status are clearly distinguished. Check actual rendered figures on desktop and mobile when available; distinguish source inspection from visual verification. Do not claim browser access or add browser CI solely for this purpose.

- Check that problem-first illustrations explain the actual motivating scenario, not generic architecture; check intended panel containment, card alignment and boundary crossings explicitly.

- Reject sections that introduce an abstraction before a concrete situation, rely on repository links instead of explaining the evidence, or require readers to decode a technical graph to understand the problem. Check owner-confirmed real scenarios versus explicitly imagined outcomes; verify the repeated example connects normal, exceptional and recovery paths. Review article grouping as a blog editorial choice.

- Reject unnecessary tables for item-to-description mappings, supplemental disclosure panels/cards, duplicated figure relationship inventories, and redundant notes. Check footnote references, definitions, rendered anchors and return links; preserve material qualifications and evidence. Keep tables only for multi-criterion comparisons or genuinely multidimensional data.

- Check Reflective narrative: each transition should follow from an unresolved question or trade-off in the previous section. Reject mechanical concatenation and repeated introductions. Distinguish an exploratory hypothesis (such as a portable context vector) from implemented behavior. Verify series numbering and removed draft routes after merging.

Apply Owner's reflective voice in editorial/writing-style.md. Flag generic openings, premature conclusions/identifiers, and missing practical consequences. Check that each transition grows from the previous concern and that figures explain the question rather than restating headings.

Review the core_ideas coverage map against the submitted priorities and article. Flag a missing, buried or unsupported core idea, disproportionate implementation detail, and unacknowledged reprioritization. Confirm claims, examples and figures address the core reader questions; distinguish editorial inference from owner-confirmed priority.

Check repetitive generic headings ('무엇'), box-card visual repetition, and whether each figure conveys a relationship unavailable from the adjacent prose. Prefer source-backed comparison tables and concrete examples when appropriate; verify third-party capability and availability claims.

Apply the Problem-led titles and readable technical prose section of editorial/writing-style.md. Check descriptive titles, selective emphasis, narrative rather than progress-report phrasing, and visible series navigation in reading order. This takes precedence over earlier question-led heading guidance; retain genuine questions in body prose.

Apply the Visual selection and acceptance gate in editorial/visual-style.md and Article grouping and accessible titles in editorial/decision-narrative.md. Do not treat a successful build as visual acceptance. When merging drafts, reconcile references, links, series order and static checks.

## Mandatory staged quality gate
Read editorial/research-policy.md, editorial/quality-rubric.md and editorial/feedback-log.md. Apply research-post, plan-post and create-figures before final review; use publish-post for preview delivery. Record evidence map and concrete rubric findings. Do not claim independent review or execution unless performed. Preserve existing authorization rules.

## Example-first acceptance (mandatory)
Before drafting, create a scenario ledger: input, desired output, concrete values, implementation path, intermediate state, failure case, evidence status. Each central section must use the same scenario or explicitly explain the transition. Place equations and figures beside the operation they explain; define variables and substitute numeric values. For image algorithms execute a reproducible reference or actual implementation, retain source and output, distinguish the two. For abstraction show before/after responsibilities and a concrete change. Reject appended technical digressions after conclusions, duplicate explanations, and figures without interpretation. Review must cite section-specific findings and mark unexecuted checks pending. Do not declare PASS solely from a score or CI.

## Scope gate (takes precedence over generic narrative templates)
Read editorial/article-scope.md. Establish owner-confirmed article boundaries before drafting; review paragraph ownership, transitions and display math. Do not expand an article merely to satisfy a generic checklist. Reject scope drift and excessive heading fragmentation.

## Enumerated feature coverage
When the owner requests each task or feature, enumerate the actual supported modes from source and verify each has substantive prose explaining purpose, input/output, interaction and a concrete example. A summary table or one detailed representative is not coverage. For abstraction inspect common base, concrete subclasses, creation/dispatch, shared state and extension cost; distinguish actual patterns from analogies. Record missing modes before pushing preview.
