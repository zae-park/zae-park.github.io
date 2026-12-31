# Blog integration

Canonical repository: https://github.com/zae-park/zae-park.github.io (main).

## External project setup
Add the following pointer to the project's AGENTS.md, equivalent project instructions, or a user-level skill that applies across projects:

> When the user requests a blog handoff, read the current submit-post skill at https://github.com/zae-park/zae-park.github.io/blob/main/.agents/skills/submit-post/SKILL.md and its referenced policy and schema using an authenticated GitHub tool. Follow the workflow and return the issue URL. Do not publish private material or directly edit the blog.

A remote skill is not automatically installed by placing it here. Configure the pointer in each runtime or globally. If network/tool access is absent, return a preview without submitting. GitHub MCP/connector or authenticated gh CLI can perform the issue write; no custom MCP or A2A server is required.

## Issue contract
Title prefix: [Post]. Body: readable summary and fenced JSON matching schemas/post-submission.json. Use submission_id to detect retries and duplicates. Manual submissions can use the issue form, but editorial agents must normalize them to the same contract before drafting.

New submissions use schema_version 3 with visual_specifications and the evidence-backed decision journey contract in decision-narrative.md. Versions 1 and 2 remain readable for existing issues; it is not the format for new submissions. A needs-context submission is a candidate, not approval to invent rationale. Editors verify source links and ask for missing owner context before claiming a complete decision history. Schema checks are structural; semantic source and readiness checks are performed by the agent.

## Example requests
- Source project: "이 내용을 내 블로그에 포스트로 전달해 줘."
- Blog project: "포스트 후보 Issue를 검토하고 #번호를 초안으로 작성해 dev에 push해 줘."

The owner selects issues for drafting. Routine changes are pushed directly to dev; no per-task PRs. Only create a dev-to-main release PR on explicit owner request after reviewing accumulated changes and validation. No always-running agent or automatic issue-triggered generation is installed. Authorized main/dev pushes trigger the combined Pages workflow. Build command: npm run build.

## Preview and backlog
See [preview.md](preview.md) for dev preview setup and [TODO.md](TODO.md) for the editorial workflow backlog. Preview is public at /dev/ and shares a Pages deployment with production at /.

For visual handoffs read [visual-style.md](visual-style.md). While this change is on dev only, explicitly request the dev version of the submission skill and all its referenced contracts together; main remains the default canonical release.

New v3 handoffs must editorially include ranked `core_ideas` with takeaways, rationale, reader questions, evidence and decision references. The source project communicates intellectual emphasis; the editor maps it to articles/sections and reviews coverage. Older v3 issues remain schema-valid.

For editorial Figure design and implementation, follow [reference-first handoff](figure-reference-handoff.md) and [type-specific construction](figure-construction.md); retain the actual accepted visual and portable source in the repository before moving new Figure work to implementation. This is an editorial-stage contract, not a change to external project submission schema.
