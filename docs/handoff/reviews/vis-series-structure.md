# zae-vis series structure and visual placement review

- State: REVIEW (author self-review, independent acceptance pending)
- Baseline: 38bd0c2540b2031f81d0713d2aea7813b5cd62d5
- DEV only; no main promotion, shared figure engine/theme/viewer/skill changes, or new feature claims.

| Article | Markdown characters before → after | Editorial change |
| --- | ---: | --- |
| zae-vis-phase0-memory.md | 11837 → 11269 | 중복 분류 설명 정리, 초기 설계와 후속 구현의 경계 명확화 |
| zae-vis-phase0-evolution.md | 8939 → 8697 | 서비스 비교와 중복 표 간소화, schema와 개념 변화 사례 분리 |
| zae-vis-phase1-knowledge.md | 17935 → 17260 | 용어표 네 개 본문 통합, 식별과 schema 변화 연결, Revision/Fence Figure 이동, 재시도 및 복구 연결 |
| zae-vis-phase2-knowledge.md | 10385 → 10563 | 추출→검증→검토→평가→정의 변경 순서, 실제 화면을 해당 설명에 각각 분리 배치 |
| zae-vis-phase3-agents.md | 6995 → 7055 | CLI/MCP 동일 저장소의 예시로 시작, 권한과 재시도 이유 연결 |
| zae-vis-phase4-context.md | 9565 → 9756 | 현재 상태와 과거 성공 구분으로 시작 및 종료, 예산과 재개 판단 연결 |

The article count, publication/draft locations, dates and routes remain unchanged. Cuts remove duplicate or glossary-like passages rather than implementation evidence. Existing image references are kept: 28 designed figures and two application screenshots, 30 visual assets in total. Phase 2 screenshots are now standalone Figure 4 (Knowledge Review) and Figure 6 (Evolution Center), and metrics is Figure 5. The screenshots use synthetic examples distinct from the prose scenarios; captions identify the actual displayed record and pre-application state. Both original 1440px captures were inspected at 720px local raster size; smaller display requires the existing zoom viewer. No deployed browser or independent visual acceptance inferred.

Source checks: sequential figure numbering, original asset sets, footnote definitions/references and balanced fences checked. Node syntax check on updated site validation passed. Previous run #330 built Astro successfully but failed its Phase 1 filename assertion after the preceding redesign. This change updates the project-specific exact expected assets and Phase 2 screenshot ordering/caption attachment assertions; checks are not disabled. New deployment pending.
