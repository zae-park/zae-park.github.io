# Editorial infrastructure backlog

## Preview (in progress)
- [x] Isolated Hexo dev configuration, preview banner and noindex.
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
