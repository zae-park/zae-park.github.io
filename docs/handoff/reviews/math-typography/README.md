# Inline math typography review (2026-12-31)

Scope: owner-approved DEV-only shared article typography, no article/figure asset changes, no production promotion. Base dev commit: `f713d166fe379e01df9e09842d49f5b9bd3aedb3`. Existing handoff completed; separate typography maintenance, not a new Figure implementation task.

## Change
KaTeX inline math changes from its default 1.21em to 0.95em of surrounding prose. Display math retains 1.21em; local scrolling and native baseline, line-height, operator break opportunities, and script scaling are unchanged. Writing and review guidance distinguishes short inline notation from stacked/tall display math. Both Inductive Bias articles already use display forms for complex equations; no source rewrite required.

## Local visual self-review
Used actual DEV HTML downloaded from the introduction and architectural articles, actual deployed CSS and all 59 math font assets, with the proposed CSS rule added to local Chromium 133 via Playwright. External scripts, nonessential images and externally hosted prose fonts were blocked in this isolated text-only preview, so this is not a full-site or live-deployment check. No independent second reviewer. Checked 1280/390/350/320 CSS px viewports (actual narrow article widths 350/310/280 px).

| Article | Inline / display count | Inline overflow after | Page overflow after |
|---|---:|---:|---:|
| Introduction | 86 / 9 | 0 at all widths | 0 at all widths |
| Architectural | 120 / 15 | 0 at all widths | 0 at all widths |

Desktop: 17px prose, inline 20.57 → 16.15px, display 20.57px unchanged. Mobile: 16px prose, inline 19.36 → 15.2px, display 19.36px unchanged. One introduction display formula at 320px requires the existing local scroll; no page overflow. Visual comparison shows less disruptive wraps; short tuples, superscripts/subscripts, Greek symbols and adjacent Korean text remain legible. KaTeX 0.16.25 fixture: 1280/320, light/dark, simple quotient and standalone fraction/matrix; no math parse error or page overflow. Full checkout/build not executed locally (Git transport certificate failure); DEV workflow and live preview verification are separate.

## Representative captures
- [Introduction, desktop before](intro-1280-before.png) / [after](intro-1280-after.png)
- [Architectural, 320px before](advanced-320-before.png) / [after](advanced-320-after.png)
- [320px synthetic math fixture, light](fixture-320-light.png) / [dark](fixture-320-dark.png)

Local typography self-review: PASS within the stated scope. DEV CI and live deployment remain pending at the point of this record.
