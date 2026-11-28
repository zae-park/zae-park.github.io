# Editorial infrastructure backlog

## Preview (in progress)
- [x] Isolated Hexo dev configuration, preview banner and noindex.
- [x] Dev-only GitHub Actions build and downloadable artifact.
- [x] Optional deployment to dedicated public blog-preview repository.
- [ ] Owner creates preview repository and configures Pages, token and enable flag.
- [ ] Verify first build/deploy, mobile rendering, links, images, and production isolation.

## Editorial workflow (deferred)
- [ ] Define issue labels and lifecycle transitions (submitted, needs-context, ready, writing, review, revision, approved, published).
- [ ] Record draft version, source commit, preview URL, evidence gaps and checks in issue.
- [ ] Process owner review comments and track revisions.
- [ ] Validate submission schema and source references automatically.
- [ ] Evaluate owner-authorized issue-triggered agent execution; do not start agents on arbitrary issue input.
- [ ] Define release approval, issue closure and published URL tracking.
- [ ] Decide how to isolate approved posts from unapproved drafts when releasing dev to main.
