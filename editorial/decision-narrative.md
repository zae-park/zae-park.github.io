# Evidence-backed decision narrative

The blog should explain how and why a design evolved, not just enumerate its final components. The canonical unit is a decision journey: a traceable chain from problem and initial approach through alternatives and evidence to the selected mechanism. One article may contain several journeys; split into a series when each is substantial.

## What to capture

For each central decision:
- Initial approach: what was proposed or actually implemented, why it seemed suitable, and its benefits. If none is documented, mark unknown or not applicable.
- Trigger: what exposed the limitation or motivated reconsideration. Distinguish an observed incident, measured result, anticipated risk, hypothetical case, and owner preference. Do not present a design discussion as a production failure.
- Scenarios: concrete inputs or conditions, expected behavior, failure mode of the initial approach, behavior of the chosen approach, and whether the scenario was observed, tested, hypothetical or unresolved. Include normal cases, boundary cases, ambiguity, conflicts, and recovery where relevant. Never claim exhaustive coverage without a defined scope and justification.
- Alternatives: options actually considered (including keeping the old approach), advantages, drawbacks, and why accepted, rejected or deferred. Newly suggested alternatives must be identified as editorial hypotheses, not historical deliberation.
- Owner rationale: explain the owner's explicit priorities and why they led to the choice. Distinguish owner-stated, documented, inferred, and unknown rationale. An inference must not be presented as the owner's personal motivation. If only a conversation contains the rationale, obtain public disclosure approval for a paraphrase; never publish raw private conversation.
- Selected design: explain components, responsibilities, control/data flow, contracts, invariants, failure handling and trade-offs where relevant. Include diagrams or pseudocode only when supported or clearly identified as illustrative.
- Verification and limits: distinguish proposed, implemented, and measured claims per decision; report conditions, metrics, baselines, results and reproducibility when available. Record open questions and remaining risks.

## Provenance
Each source has a unique source_id. Each claim-bearing journey element should reference one or more source IDs where available. Prefer public commit-pinned GitHub permalinks with path and section/line locator; record mutable links as such. For owner-confirmed rationale without public documentation, record a public-safe paraphrase only after explicit disclosure approval and mark provenance owner-confirmed; no private URLs or transcripts. An issue's own assertion is not independent evidence of implementation or performance. Do not fabricate source links.
Check that every source ID used exists, IDs are unique, and evidence supports the specific claim. JSON Schema validates structure, not these semantic checks.

## Readiness gate
ready: each central decision has a clear problem, documented or owner-confirmed rationale, concrete scenario(s) where applicable, chosen mechanism, trade-offs and appropriate evidence; any unknowns are noncritical.
needs-context: a central rationale, failure/trigger, mechanism or evidence needed for the intended article is missing or unverified. List precise questions and relevant missing artifacts. Do not invent answers.
An older v1 issue is a lead, not automatically a ready v2 handoff. Reconstruct what public evidence supports and request missing owner reasoning; never modify the original issue without permission.

## Illustrative writing pattern (synthetic, not project history)
An initial fixed type model made implementation straightforward. During design review, a hypothetical case showed that one term could refer to two different kinds of entity. Simply adding fields would not resolve the ambiguity. We considered preserving the old meaning, splitting the concept, and redefining it; some cases depend on the user's intent rather than an objective rule. For that reason, in this example the design delegates semantic decisions to the user while a deterministic service applies approved changes. Explain the concrete service contract, state transitions, impact analysis and failure handling next.

Use this pattern only when the evidence supports it. An anticipated risk is not an actual incident; a proposed design is not an implemented solution.
