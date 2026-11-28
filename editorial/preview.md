# Dev preview

Production remains https://zae-park.github.io/ with its existing publishing procedure. This change does not alter production Pages settings or deploy branch. The preview is a separate public project site at https://zae-park.github.io/blog-preview/ (not a second user site). A root github.io hostname requires the matching GitHub user/organization.

## One-time owner setup
1. Create a **public, dedicated, disposable generated-content-only** repository named blog-preview under zae-park, initialize main with a README. Do not put source or valuable files there: each preview replaces its published tree.
2. In blog-preview Settings > Pages choose Deploy from a branch, main, /(root).
3. Create a fine-grained personal access token restricted to blog-preview with Contents read/write (metadata read is implicit). Do not grant source repository or account-wide access. Set expiration and rotate as needed.
4. In source zae-park.github.io Settings > Secrets and variables > Actions, add repository secret PREVIEW_REPO_TOKEN with the token; add repository variable PREVIEW_PUBLISH_ENABLED = true. Never put token values in issues, code, or chats.
5. Push dev or run Dev blog preview on the dev branch. workflow_dispatch may require the workflow file to be present on the default branch first; dev pushes work independently. Verify the Actions run and the target Pages deployment before using the URL.

Without the flag the workflow only builds and uploads a downloadable artifact. The source repo GITHUB_TOKEN cannot write to another repo. The optional publish job uses the restricted token to push static output to blog-preview/main; it never pushes to the production repository. The target branch must allow that push. Do not disable existing source rulesets.

## Local build
```sh
npm ci
npx --no-install hexo generate --config _config.yml,_config.preview.yml
python3 scripts/preview_finalize.py
```

Preview output is public-preview/. The preview includes dev posts and Hexo drafts, has a visible banner, disables site Google Analytics in the shared head and requests no indexing. Noindex is not access control; all preview content and GitHub history remain public. Never render raw issue bodies or private material into posts. Issue candidates appear only after an editorial agent writes a draft.

The root-path finalizer handles common HTML attributes and CSS url() references; check actual rendering, srcset, script-generated links and other custom assets separately. No production deploy command is invoked. For release, review the accumulated dev diff (including drafts) before creating a dev-to-main PR; unapproved posts must not be included as published posts.
