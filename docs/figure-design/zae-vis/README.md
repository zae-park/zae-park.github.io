# zae-vis Figure design ledger and references

Baseline: aa928c5466bcf16b0245c328b946b34c0abfccac. Scope: six articles / 28 existing inline Figures. Current DEV deployment #329 succeeded. Review of local 350 px rasterized assets and surrounding paragraphs; not browser or independent visual acceptance. Existing approved files preserved; only versioned candidate replacement paths on DEV, no main or shared renderer/theme changes.

## Reader-question ledger

| Article / Figure | Reader question and visual inference | Decision |
| --- | --- | --- |
| P0 memory 1 | How can work pass from Claude to Cursor and back? Round-trip actors, not execution claim. | Retain |
| P0 memory 2 | What six questions arise for one backup task? Six aligned questions, not six physical stores. | Retain; dense labels zoom |
| P0 memory 3 | Which parts of a memo become observations, candidates, state and evidence? Record decomposition; no direct approval. | Retain; dense labels zoom |
| P0 memory 4 | What breaks if two agents save a stale file? Same v1 inputs, v2 comparison. | Retain |
| P0 memory 5 | Why search alone cannot supply mandatory rules/state? Compare incomplete search vs planned package; P4 explains actual mechanism. | Retain; conceptual |
| P0 memory 6 | Why returning agent cannot reuse old authority? rev4/fence2 vs rev5/fence3. | Retain; planning example |
| P0 memory 7 | Which shared boundary owns rules? Conceptual architecture, not proof of implementation. | Retain; dense labels zoom |
| P0 evolution 1 | How does experiment evidence inform another hypothesis? Relationship graph, hypothetical integration. | Retain; dense labels zoom |
| P0 evolution 2 | What stays common across different types? Shared core beneath three instances. | Retain |
| P0 evolution 3 | How does missing historical dataset information survive schema changes? Before/after fields and stable ID. | Retain |
| P0 evolution 4 | How can Agent mean three different things? Aligned actual-looking excerpts and interpretation. | Retain |
| P0 evolution 5 | Who decides classification changes? Conceptual reviewed split, not automatic migration. | Retain |
| P1 1 | What conflicts arise when two agents share one experiment? Situation sketch. | Retain |
| P1 2 | What is a fact versus a guess? Annotated synthetic log; graph not measured. | Retain |
| P1 3 | Which dataset applies Dec 2, even if C registered last? Valid-time interval. | Retain |
| P1 4 | Why does old Fence 1 fail once Claude returns with Fence 3? Timeline. | Retain |
| P1 5 | Why can current Revision and stale Fence still fail? Independent comparison rows. | Redesign: Korean labels, bigger type, explicit independent guards |
| P1 6 | When same key returns, why not run again? Request/response sequence. | Retain |
| P1 7 | Which four writes commit or roll back together? Transaction containment. | Retain |
| P2 1 | What can happen after approval? lifecycle and evidence validity; maintain source edges. | Retain; dense zoom |
| P2 2 | Why model preview is not independently verified? Two independent paths converge only on matching candidate. | Retain |
| P2 3 | Why real citation can fail to support a claim? Annotated record and two claims. | Retain |
| P2 4 | What exactly counts in precision and recall? Ten aligned examples with intersection. | Redesign: two-row membership and visible denominators |
| P3 1 | Why don't CLI/MCP manipulate storage directly? Two adapter paths to same loopback HTTP contract. | Redesign: distinct input ports and visible authorization boundary |
| P3 2 | What happens after response loss? A committed request, independent replay/conflict/revocation cases. | Redesign: common cause, independent comparison; no false sequence |
| P4 1 | Why does a historical CI pass not replace NOT_RUN? Real synthetic checkpoint/current record, authority not similarity. | Retain current evidence comparison |
| P4 2 | What happens at an exact UTF-8 budget? Compare same mandatory size to limit; optional item individually rejected; mandatory over-limit rejects entire package. | Redesign: threshold plot (zoomed domain explicitly labeled), separate outcomes |
| P4 3 | When does latest query return READY, REVIEW or BLOCKED? Branch by same/changed/error; explicit confirmation. | Redesign: state tree and review outcome; no automatic action |

## Six detailed design briefs (before implementation)

Common: SVG 520-unit width (or 560 if needed), desktop 720px and mobile 350/320px; primary text 20–23 units, detail 18–19; Korean explanations Noto Sans CJK KR and exact code symbols DejaVu Sans Mono / monospace. Cobalt/current, gray/reference, amber/review, red/reject, green/accepted with direct textual labels. No chips surrounding identifiers. Local original SVG, manual semantic layout; no new renderer. At 320 px, primary target ≥12 px; secondary 18 units ≈11.1 px, zoom as secondary detail. Render all sizes and test for truncation/overlap before linking. Old files stay intact.

### P1 Figure 5 — independent guards (logical, aligned table)
Anchor: "Revision은 어떤 기록을 기준으로 변경하려 했는지 ... Fence는 해당 요청이 현재 작업 권한". Synthetic current Revision 2, Fence 8 (same as original). Rows (2,7), (1,8), (2,8). Highlight each mismatch at its own column; result rejects first two, guard pass on third, not authorization or commit. No arrows. Four columns with Korean row names; labels/results aligned. Caption: original retained, add "두 조건 통과는 전체 요청 허가를 뜻하지 않는다." Test: correct revision alone not enough.

### P2 Figure 4 — extracted candidates (quantitative, binary membership)
Anchor: "정답 여섯 개 ... 추출 다섯 개 ... 일치하는 네 개". Ten numbered cells; true rows 1–6, extracted 1–4 and 7; same index column, matched columns highlighted. Exact precision 4/5=.80, recall 4/6≈.667; synthetic counts, not measured. No edges. Inline numbers and legend. Test: false negative 5,6; false positive 7; 8–10 neither.

### P3 Figure 1 — transport and boundary (technical, two convergent routes)
Anchor: "CLI와 MCP는 별도의 지식 저장소가 아니다." Top pair MCP client and CLI, left stdio to zaevis-mcp and right zaevis-agent (CLI label already on node); independent downward paths into distinct top ports of loopback HTTP. Common boundary checks caller/profile, range/contract; no direct SQLite or automatic approval. Logical request arrows only, response omitted; caption note. Test: agents do not bypass server; MCP is transport not model. Evidence article's pinned ADR and capability links.

### P3 Figure 2 — replay outcomes (logical, small sequence + aligned alternatives)
Anchor: "요청의 식별자는 응답을 받았는지 여부와 별개". K/P submission → server writes proposal + Receipt K; response lost shown as event, not rollback. Alternatives same K/P, same K/different P, current grants changed: existing Receipt subject to access, conflict, access rechecked. READ revoked restricts body, PROPOSE revoked as well blocks receipt. Not consecutive alternatives. No reconnect automatically writes. One vertical connector in sequence; no connectors between outcome rows. Exact identifiers monospace. Test: key rotation and request identity distinct. Evidence P3 exit and ADR.

### P4 Figure 2 — byte budget (quantitative, aligned dot plot)
Anchor: "내용 예산 B를 8,192 bytes ... 필수 묶음 자체 8,300". Use canonical example 7900 base, 8300 trial A, 8100 trial B, 8300 mandatory-only other case. Shared zoomed axis 7800–8400 B; vertical threshold 8192 and point labels (not a zero-origin bar); base and trial labels explicitly hypothetical. Rows independent except base/trials; A rejected doesn't accumulate; fourth row distinct mandatory-overflow case. Include required/optional meaning in caption and nearby existing field table rather than repeating it as cards. Test: optional rejection preserves mandatory; mandatory overflow yields no package. Source P4 budget and design docs in article.

### P4 Figure 3 — refresh and review (logical, state branches)
Anchor: "필수 내용이 달라지면 REVIEW ... 사용자가 confirm ... READY". Current rev8 READY; fresh requery checks full mandatory context. Three alternatives: unchanged → READY; changed (illustrative rev9) → REVIEW → confirm → READY; failed/revoked → BLOCKED, no old context. A fresh request still required before important action; confirm not execution or permission grant. Use three directly labeled branch ports, no false join; arrows only state transitions. Test: same revision may still have required-context changes, no automatic recovery. Source P4 client contract and design.

## Implementation & author visual check

All six replacement SVGs rendered at 720, 350, 320 px (Inkscape); opened each side-by-side contact sheet. Revised P3 access terminal label, P3 retry key-rotation label, P4 budget threshold alignment and re-rendered at all sizes. No observed clipping or overlapping label; secondary labels are near 11 px at 320 px. P4 Figure 2 relocated adjacent to actual numerical budget example and duplicate text block removed; required vs optional fields remain in native Markdown table. P4 Figure 3 describes three alternatives. Source SVGs are reproducible direct authoring inputs. Original figure URLs preserved on disk. Prior 28 assets inspected at 350 px only; no full browser/zoom or independent acceptance. New DEV build pending.

| SVG | SHA-256 |
| --- | --- |
| [revision-fence-design-r2.svg](../../../source/diagrams/zae-vis-phase1/revision-fence-design-r2.svg) | `89e442d18d99b56c5614e480e35678c60b8fbe89405dc5addb1319eb56134a78` |
| [extraction-metrics-design-r2.svg](../../../source/diagrams/zae-vis-phase2/extraction-metrics-design-r2.svg) | `b2eccb0c198949bc3b4e46aec5f1b89457b2087b720508a820dc110df57fc90c` |
| [access-design-r2.svg](../../../source/diagrams/zae-vis-phase3/access-design-r2.svg) | `be815b4450156a25cc2902c8473e5058042a1b036d3c72b85d9822e42c3952cb` |
| [retry-design-r2.svg](../../../source/diagrams/zae-vis-phase3/retry-design-r2.svg) | `b2a2a9c7e3c994b9850cc493c87d96a046416362d0d131d093f124ae0040b8e7` |
| [package-budget-design-r2.svg](../../../source/diagrams/zae-vis-phase4/package-budget-design-r2.svg) | `d62fdf235feddcf8494d7ae10d40a471176b262e47db04adb90eb853c4e92553` |
| [resume-review-design-r2.svg](../../../source/diagrams/zae-vis-phase4/resume-review-design-r2.svg) | `b0a25036e65fd811d8048fd82340e58223c5422c4be140cde051bdb850e881f6` |

## Editorial structure follow-up

The 28 designed Figure entries exclude the two actual application screenshots. The six articles now reference 30 visuals in total, with no new pixel/asset changes in this follow-up. Phase 2 Knowledge Review screenshot is Figure 4 directly after candidate review; metrics design is Figure 5; Evolution Center screenshot is Figure 6 directly after definition/approval explanation. Both captions distinguish synthetic preview data from illustrative narrative examples. See [structural review](../../handoff/reviews/vis-series-structure.md).

## Phase 3–4 reader-focused re-design

See [depth and visual review](../../handoff/reviews/vis-phase34-depth-visual.md). Five inline figures now show annotated revision/receipt excerpts, historical/current state comparison, quantitative budget plot and task delta. Three original flow diagrams remain linked as detailed references; old assets remain versioned. P4 comparison and budget layouts retained with larger mobile text and axis margin. All five R3 SVGs were rendered and inspected locally at 720/350/320 px; integrated browser/independent acceptance pending.

## Phase 3–4 R4 author revision

[Design and raster review](../../handoff/reviews/vis-phase34-inference-r4.md). Six linked figures replace five R3 inline figures: shared-record, retry-timeline, history-authority, context-package, budget-space, resume-delta (all `-r4.svg`). The additional context-package visual shows the actual illustrative grouping missing from R3. Time, quantities, document excerpts and relationship arrows replace summary-only cards. Earlier SVGs remain available on disk; technical reference figures remain linked. 720/350/320 local raster review performed; integrated and independent acceptance pending.

## R6 post-expansion Figure audit

[Review and source hashes](../../handoff/reviews/vis-phase34-visual-r6.md). Retain 5 existing R4 visuals, revise the P3 retry arrowheads in `retry-timeline-r5.svg`, add P4 `resume-reference-r5.svg` to distinguish saved selection references from freshly read context. Prior versions preserved. Recheck all final seven at 720/350/320 px; no bounds overlaps; mobile inline warning retained. Existing native roles table refined rather than introducing duplicate figure. Inline tool marks are not Figures; [icon provenance](tool-icon-provenance.md). Integrated R6 preview and independent acceptance pending.
