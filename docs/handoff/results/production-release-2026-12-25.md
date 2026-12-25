# Production release preparation (2026-12-25)

Owner explicitly requested production deployment and confirmed the seven zae-engine articles may be included; zae-vis Phase 4 and existing four zae-labeler / five zae-vis revisions are included. All eight draft files move to posts, with unchanged publication date and slug. Only project-link metadata changes in three representative posts. No Figure, viewer, deployment workflow or CV changes in this commit.

Public project links (official repository README and repository homepage):
- zae-labeler: https://zae-labeler.web.app (web app)
- zae-engine: https://zae-park.github.io/zae-engine/ (documentation)
- zae-vis: https://github.com/zae-park/zae-vis (project README, screens, installation and Releases; dedicated GitHub Pages route returned HTTP 404 on direct inspection). Owner requested GitHub project page instead of release-only link.

Home and project index use separate article-navigation and service links. Project detail keeps repository access. Optional service fields are metadata-driven. Added release route and link checks for production/preview; check-site.mjs syntax check passed. Full local build unavailable (GitHub clone certificate failure); existing Actions must verify DEV before release. Owner approval is not an independent visual PASS; existing mobile label/interaction caveats remain recorded in CURRENT.

Main is five commits ahead of the common ancestor; six CV/portfolio paths are main-only changes, unchanged on dev from the ancestor. Preserve them using a normal dev-to-main merge, not a squash or overwrite. No main changes at preparation time.
