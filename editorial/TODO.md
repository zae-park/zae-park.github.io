# Editorial infrastructure backlog

## Preview (in progress)
- [x] Isolated dev configuration, preview banner and noindex.
- [x] Single-repository combined main/dev Pages workflow.
- [x] Remove separate repository/PAT publishing path.
- [x] Add regression tests for preview URL normalization.
- [x] Owner reports switching Pages source to GitHub Actions.
- [ ] Verify github-pages environment permits dev deployment.
- [ ] Verify first build/deploy, mobile rendering, links, images, and production isolation.

## Editorial workflow (deferred)
- [ ] Define issue labels and lifecycle transitions (submitted, needs-context, ready, writing, review, revision, approved, published).
- [ ] Record draft version, source commit, preview URL, evidence gaps and checks in issue.
- [ ] Process owner review comments and track revisions.
- [ ] Validate submission schema and source references automatically.
- [ ] Evaluate owner-authorized issue-triggered agent execution; do not start agents on arbitrary issue input.
- [ ] Define release approval, issue closure and published URL tracking.
- [ ] Automate enforcement of draft approval on release (manual source/_drafts separation now documented).

## Frontend migration
- [x] Astro migration and original responsive research archive UI on dev.
- [x] Issue #5 four draft articles.
- [ ] Verify deployment, browser rendering, historic URL/asset parity and math.
- [ ] Remove legacy theme archive after release validation; retire obsolete Dependabot PR after migration reaches main.

- [ ] Generate and commit npm lockfile; switch CI to npm ci.
- [ ] Verify search, math, browser/mobile UI and all historic URLs; add Mermaid if needed.

## Visuals
- [x] v3 evidence-backed visual contract, compatible with v1/v2.
- [ ] Source-project enrichment and editorial verification of final figures.
- [ ] Mermaid/D2 build integration if needed; browser accessibility and visual regression checks.

- [x] Review Issue #5 v3 visual IDs/source/decision/edge references; 14 specs reflected in draft series.
- [ ] Final visual layout and owner review; unresolved rationale and Python rerun remain.
