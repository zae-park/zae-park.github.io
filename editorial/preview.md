# Dev preview — single repository

Production: https://zae-park.github.io/ (main source).
Preview: https://zae-park.github.io/dev/ (dev source, including Hexo drafts).
The existing master branch is retained as the last legacy static deployment backup. Do not use hexo deploy or push generated files to master.

GitHub Pages Source must be GitHub Actions. The owner has reported switching it. The github-pages environment must allow both main and dev deployment branches; if the first dev deployment is blocked, add dev to the allowed branches in Settings > Environments > github-pages, keeping existing restrictions otherwise. No new repository, PAT or custom secret is needed.

Every main/dev push triggers one serialized workflow that builds both current source branches in separate checkouts, combines production/public and preview/public-preview under site/ and site/dev/, and uploads one Pages artifact. The deploy job runs only after both builds and validation succeed. Production root is built exclusively from main. A failed build does not publish a partial artifact. The two branch SHAs are recorded in the Actions summary. Only trusted contributors may modify deployment-capable main/dev workflows; a dev workflow has authority to deploy the shared site, so source separation is not a security sandbox.

## Local preview validation
```sh
npm ci
python3 -m unittest discover -s scripts -p 'test_preview_finalize.py'
npx --no-install hexo generate --config _config.yml,_config.preview.yml
python3 scripts/preview_finalize.py
```

Preview has a visible banner, noindex and disables site Google Analytics in the shared head. This is public, not access-controlled. No raw issue bodies are rendered. An issue becomes visible only after an agent writes a draft. Root-relative common HTML/CSS links are adjusted for /dev/; verify actual browser rendering and custom links separately.

New unapproved articles belong in source/_drafts/ with explicit stable title/date/slug conventions. Production render_drafts remains false. Move only owner-approved articles to source/_posts/ before a dev-to-main release; inspect the full diff for unintended publication. Existing published article edits on dev must also be approved before release. The first combined deployment replaces the previous generated site with the current main build; review existing URL compatibility. Keep master intact for rollback via branch-based Pages if necessary.
