---
name: submit-post
description: Transfer public-safe technical insights from a project to the zae-park blog as a structured GitHub issue when the user requests a blog handoff.
---

# Submit post
1. Read the current canonical policy and schema in the blog repository (main): editorial/publishing-policy.md and editorial/schemas/post-submission.json. If unavailable, stop before writing externally.
2. Extract only the requested topic, motivation, design decisions, alternatives, evidence, limitations and public references from the available project context. Distinguish proposed, implemented and measured claims. Never invent results.
3. Prepare a schema-compliant JSON payload. Use a stable submission_id based on a public-safe topic/project alias and topic slug; do not expose private repo names, commit hashes or paths. Unknown references may be omitted.
4. Apply the public disclosure gate in the policy. A handoff request alone does not authorize disclosure of private material. If unsure, show a sanitized preview and obtain explicit approval before creating an issue.
5. Search open and closed issues for the submission_id and related topics. If already present, return its URL; update only with user authorization. Do not blindly retry a failed write.
6. Use an authenticated GitHub connector/MCP or gh CLI with issue write permission to create an issue in zae-park/zae-park.github.io. Title: [Post] <title>. Body: public-safe readable summary plus a fenced json block containing the payload. No attachments containing private data.
7. Return the issue URL, submission_id and any omitted or unverified information. If tools are unavailable, return a local preview instead; never claim submission succeeded.

Do not write posts, open publishing PRs or deploy from a source project. This skill is invoked on explicit user request, not automatically.
