---
name: write-post
description: write post stage for evidence-grounded technical blog articles.
---

# write-post

Read AGENTS, publishing-policy, writing-style, decision-narrative, visual-style, article-scope and submission schema. Follow research-post then plan-post. Write coherent first-person narrative only where owner evidence supports it; distinguish hypothetical examples and actual history. Explain problem, alternative, mechanism, concrete input/intermediate/output and limits for each central idea. For abstraction show actual common contracts, dispatch, state and extension cost. For algorithms define variables, use standalone $$ display blocks, show computed outputs and failure cases. For integration trace caller, transport, validation, persistence and recovery. Avoid mechanical headings, duplicate tables and appended digressions. Preserve evidence and existing URLs. Apply design-figure before create-figures, then review-post then publish-post. New unapproved posts stay in drafts; existing published revisions remain dev-only until owner release. Never fabricate evidence or approval.

Follow editorial/article-scope.md and editorial/technical-workflow.md. Owner-confirmed scope and publishing authorization take precedence over generic templates.

Use editorial/explanation-coverage.md as a mandatory acceptance contract; integrate each required example into the narrative rather than adding isolated headings.

Apply the section necessity and natural endings rule in editorial/explanation-coverage.md: no mandatory closing section or heading without a distinct substantive contribution.

## Design-depth and visual relevance gate
Write the design argument before examples. Each central decision must connect baseline friction to the chosen abstraction, explain why its boundary is placed there, compare alternatives under the same scenario, and show consequences in actual code. Generic tutorials and numeric examples are supporting evidence, not substitutes. Distinguish reconstructed rationale from documented owner intent. Include concise takeaways without mandatory filler conclusions.

## Narrative depth and continuity
Use a natural research-blog voice, not compressed specification prose. Introduce a concrete scenario, explain how requirements differ and why the difference matters, then lead into the design question. Develop paragraphs with causal transitions and concrete intermediate steps; do not merely concatenate short factual statements. Explain alternatives in context before presenting code; interpret figures and outputs afterward. Use rhetorical questions sparingly within prose, not as headings. Preserve owner terminology and distinguish hypothetical examples from measured results. Expand substance rather than repeating claims. See editorial/narrative-depth.md for a transferable before/after example.

## Depth revision and tool mentions
When an owner finds an article thin, assess every substantive section, not just the lead or the last edited part. Establish a reader question and claim for each section; develop a specific alternative, why it falls short, the chosen mechanism, a worked example, failure and limitation where applicable. Preserve scope: adding implementation inventory is not depth. Compare complete prose before/after (excluding captions, tables, code and references), then reread for duplication and natural closure. Treat the owner's positive response to a rewrite as a style calibration, not a universal length quota. See editorial/narrative-depth.md.

Use lightweight locally sourced inline tool marks only for named products where identity aids reading; follow editorial/visual-style.md. Never require an icon for every mention or change textual content to an icon-only label.
