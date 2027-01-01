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
