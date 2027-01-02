# Blog content metadata

Project, series, category and tags are independent. The theme discovers project and series pages, counts, links and reading order from visible posts (drafts only in DEV). No new project-specific page or template is required.

Optional Markdown front matter:

```yaml
project: example-project
series: Research Notes
series_order: 1
summary: Short description for the homepage
featured: false
```

- project: stable name identifying an actual project; optional. Standalone conceptual or research articles use categories and tags only; a research subject is not a project.
- series: reader-facing series name; optional. Same name in different projects is a separate series.
- series_order: positive integer; use consecutive unique numbers within each series. If absent, date and ID provide deterministic fallback ordering.
- categories and tags: retain existing fields; use categories for broad subjects and tags for concepts.
- summary and featured: optional editorial overrides; default latest visible post, with excerpt from the body.
- URLs for posts do not change. Project and series names determine generated collection URLs; use stable, distinct names to avoid slug collisions.

- project_url and project_description: optional public project link and description. Set on a representative article; the project page and index discover them automatically.

The home and article navigation expose series as the reader-facing grouping. Project metadata and existing project URLs remain available for compatibility, but do not duplicate the series in the main blog UI. The home is a chronological feed; `featured` and `summary` remain optional metadata for possible future editorial use, not an extra home card.

- `series_group` and `series_group_title`: optional contiguous reading-order section label and title. Ungrouped articles remain in reading order. Navigation counts only visible articles; no project-specific template is needed.
- Post lists display optional summaries and series position; article pages provide a compact expandable series outline and adjacent links.

- `project_service_url` and `project_service_label`: optional HTTPS public entry point and its reader-facing action (web app, documentation, package or download). Keep the repository link (`project_url`) separate. Set the service fields together on one representative article; only the project detail page renders the service destination. Home and project index link to the internal project detail page only. Do not substitute a private/local endpoint or unverified production link.

## Languages
Korean is the default and keeps its root URLs. An English article goes in `source/_posts/en/<slug>.md` (drafts: `source/_drafts/en/`) and is served under `/en/`. English home, archive, topic, project, series and RSS pages appear automatically with the first visible English article.

- `lang`: `ko` (default) or `en`; it must match the folder, otherwise the build fails.
- `translation_key`: the same stable value on the original and its translation. It produces the hreflang links and the header language link. Leave it out when there is no translation.
- In translated articles use root-relative asset paths (`/diagrams/...`), because the extra `/en/` level breaks `../` paths copied from the original.
- Interface text lives in `src/lib/i18n.ts`, not in templates.

## Search metadata
- `summary` is also the meta description, social description and RSS description. Without it, the first prose paragraph is used.
- `updated`: optional date of the last substantive revision, shown on the article and used for `dateModified` and the sitemap. Do not set it for formatting or asset changes.
- `image`: optional raster image path (e.g. `img/...png`) for social previews; the default is the profile photo.
- Canonical URLs, Open Graph, JSON-LD and `sitemap.xml` are generated. Listing pages with fewer than three articles are left out of the sitemap. `npm run check` validates these on both builds.

## Localization gate
`npm run check:l10n` runs on dev-to-main release PRs. Every article, `source/portfolio/` page, About and Research needs an English version. Locations: articles `source/_posts/en/`, portfolio `source/en/portfolio/`, About and Research `src/views/en/` (routed from `[...route].astro`).

It fails when a version is missing, `translation_key` differs, the original changed after it was translated, or the English body or its SVG figures still contain Korean. Text in raster images is not checked. A link to a Korean figure is allowed when it is followed by `(in Korean)`; embedded figures always need an English version.

Known untranslated pages are listed in `editorial/localization-pending.json`. Remove an entry once its translation is complete. Adding one defers a translation and needs the owner's approval.

### Keeping translations current

`editorial/localization-sources.json` records which revision of each Korean original the English version covers, as a hash of the title, summary and body (the whole file for About, Research and portfolio pages). Any edit to those makes the translation outdated; tags, dates and other metadata do not. Outdated published pages fail the release check; outdated drafts and deferred pages only produce a warning.

1. `npm run l10n:diff` lists outdated translations; `npm run l10n:diff -- <page>` shows the changed Korean paragraphs, with removed words as `[-old-]` and added words as `{+new+}`.
2. Update the English version, then run `npm run l10n:accept -- <page>`. If the edit does not affect the English text, run only this.
3. After writing a new translation, run `npm run l10n:accept -- --new`.

Commit the English change and the recorded revision together. Never accept a page without reading its diff. Commit the Korean original before accepting, because the comparison looks up the translated revision in Git history.

### English figures

`tools/figures/en-labels.json` maps the Korean labels of accepted SVG figures to English. `node tools/figures/localize-en.mjs` writes `<name>-en.svg` next to each original, changing only labels and never the geometry. Edit the map, not the generated files. `npm run check:l10n` fails when a generated file no longer matches its original. Raster figures need a separate English version.

Portfolio pages link to their other language with `a.lang-link`. Assets stay in `source/portfolio/`; English pages refer to them by root path. Put English figure labels in `tools/figures/en-labels.json`, not in an edited copy.
