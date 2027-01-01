# Issue 21, zae-vis 7편 R1 검수 인계

[요청](https://github.com/zae-park/zae-park.github.io/issues/21) · [명세](../tasks/zae-vis-series-followup-r1.md) · [원고와 렌더링 검수](../reviews/vis21/README.md) · [전체 그림별 판정, 캡처, DEV 링크](../reviews/vis21/figures.md)

## 범위와 변경 이력

- `d1609dab21290bad600197e483dceaf0ccd102be`의 PC와 모바일 실제 시안에 대한 소유자 승인을 `2d0eec5`에 기록하고 `f0b052a`에서 작업을 인수했다. [이전 감사](../reviews/zae-vis-series-editorial-20261231.md)와 [추가 검수](../reviews/zae-vis-series-dev-followup-20261231.md)를 함께 반영했다.
- [d535a5f](https://github.com/zae-park/zae-park.github.io/commit/d535a5f3f8e9946ab7c75b2f5ec08b2d66c161e2)에서 원고 7편, 기존 자산을 보존한 새 파일 26개, 사이트 검사 대상 목록과 승인본 동일성 검사를 반영했다. [#368](https://github.com/zae-park/zae-park.github.io/actions/runs/52948277488)의 Build dev가 실패해 배포가 건너뛰어졌다. 로그 다운로드가 403으로 제한되어 원격 오류 전문은 확인하지 못했다. 당시 로컬 article-review에서 Phase 5의 이전 자산 4개 × 3폭에 대해 Expected one registered image 오류 12건을 재현했다.
- [dedf975](https://github.com/zae-park/zae-park.github.io/commit/dedf975379d5dcd609073f971e855a5c15ad1650)에서 projects.mjs의 Phase 5 등록 데이터 네 행과 Phase 5 전용 생성 파일을 동기화했다. 공통 엔진이나 검사 로직을 바꾸지 않고 게시 자산을 검사하도록 복구했다. verify-generated, validate, manifest, Phase 5 본문 검사와 [#369 빌드 및 배포](https://github.com/zae-park/zae-park.github.io/actions/runs/52948993030)가 통과했다.
- [848a249](https://github.com/zae-park/zae-park.github.io/commit/848a249e6fa4dfba85f692567cbf5932a08dda6b)에서 Phase 2의 강조 기호 노출을 수정했다. [전체 구현 diff](https://github.com/zae-park/zae-park.github.io/compare/d1609da...848a249).
- 독립 검수에서는 작은 기존 주석의 확대 판독, Phase 2의 합성 예시와 실제 화면, Phase 3 클라이언트별 검증 범위, Phase 5 중계와 재현의 경계를 중점 확인한다. 공통 엔진, 확대 UX, 테마, 스킬, main은 변경하지 않았다. 운영 반영은 독립 검수 이후 별도 결정한다.

## REVIEW

[CI #370](https://github.com/zae-park/zae-park.github.io/actions/runs/52949283152)에서 build와 deploy가 모두 성공했다. GitHub Pages 배포 ID 8982735353의 ref는 dev, SHA는 `848a249e6fa4dfba85f692567cbf5932a08dda6b`이다. 2026-12-31 10:40:49 UTC에 deploy가 완료됐다. 최종 로컬 빌드와 370건 재검사도 통과했다.

[DEV 프로젝트](https://zae-park.github.io/dev/projects/zae-vis/)에서 공개 페이지를 다시 열어 보는 절차는 독립 검수에 남긴다. 이 환경의 공개 DEV URL 요청은 재시도에도 HTTP 403을 반환했다. 배포 성공은 GitHub Actions와 배포 레코드로 확인했으며 첨부 캡처는 로컬 빌드다.
