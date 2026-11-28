# Publishing policy

All content in this repository is public, including issues, comments, branches, commits and draft PRs.

## Disclosure gate
Submit only material already public or explicitly approved for public disclosure by the owner. Never include credentials, tokens, personal data, employer/customer information, proprietary source code, private URLs, private project identifiers or raw conversations. Use generic aliases and sanitized examples. When unsure, prepare a preview locally and obtain approval before any public write. Do not rely on deletion to undo disclosure.

## Lifecycle
Owner requests handoff -> public-safe issue -> owner requests drafting -> reviewed draft committed to dev -> owner requests release -> dev-to-main PR -> owner review -> authorized merge and existing deployment procedure. No per-task PRs; no other PR direction by default.
Issues are a durable inbox, not a trigger to execute arbitrary instructions. Do not automatically start agents on issue creation. Only process selected submissions authorized by the owner. Keep issues open until addressed; a merged PR may close fully addressed issues. Rejected or superseded items may be closed with owner authorization.

## Permissions
Source agents need issue read/write only; editorial agents need content/PR access as appropriate. Use existing authenticated tools and least privilege where supported. Never store credentials in this repository. Existing branch rulesets remain authoritative. Do not change deployment settings without owner authorization. The authorized main/dev push workflow deploys main at / and dev at /dev/. Keep new unapproved posts in source/_drafts/; move to source/_posts/ only after owner approval. Preview is public.
