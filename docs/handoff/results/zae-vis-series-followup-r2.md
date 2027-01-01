# Issue 21 · zae-vis R2 · REVIEW

[작업 명세](../tasks/zae-vis-series-followup-r2.md) / [원고 및 시각 검수](../reviews/vis21/r2/README.md) / [기존 36개 대응표와 전후 캡처](../reviews/vis21/r2/figures.md) / [DEV 프로젝트](https://zae-park.github.io/dev/projects/zae-vis/)

- 승인본 `271932c4d26c79a597b59149c4d06284124e16a7`, 작업 기준 `27671689c39e1820e7f3ffc61415544c663a699f`, 인수 `cbfbfa4`, [구현 e1c1553](https://github.com/zae-park/zae-park.github.io/commit/e1c15530029228eafb3284df17a814c759bad65e).
- [Memory](https://zae-park.github.io/dev/2026/11/29/zae-vis-phase0-memory/) F2, F3, F7과 [Evolution](https://zae-park.github.io/dev/2026/11/29/zae-vis-phase0-evolution/) F3, F5 및 [Phase 5](https://zae-park.github.io/dev/2026/12/29/zae-vis-phase5-handoff/) F4는 PC와 모바일 원본 12개를 그대로 재사용했다. 승인 SHA-256 일치와 두 빌드의 바이트 일치를 확인했다. 검사 대상 경로와 Phase 5 전용 등록 및 복사 경로만 맞췄다.
- [Phase 2](https://zae-park.github.io/dev/2026/12/18/zae-vis-phase2-knowledge/) F4와 F6은 글 전용 표시 규칙으로 PC 전체 화면, 모바일 두 발췌와 전체 원본 링크를 제공한다. 이전 자산과 나머지 그림 및 Phase 1, 3, 4 원고는 변경하지 않았다. 공통 엔진, 테마, 확대 UX, 스킬과 main은 그대로다.
- npm install, 두 빌드 및 사이트 검사, core 24건, verify-generated, validate, manifest 통과. Chromium 로컬 본문 366건 및 무스크립트 70조건 통과. 작은 라벨은 확대 판독이 필요하다. 상세 근거는 위 검수 문서에 기록했다.
- [CI #371](https://github.com/zae-park/zae-park.github.io/actions/runs/53095367743) build와 deploy 성공. 2027-01-01 05:39:09 UTC 배포 완료. Pages 배포 ID 9000020365, ref dev, SHA e1c15530029228eafb3284df17a814c759bad65e. 검수 환경의 공개 Memory URL 요청은 재시도에도 HTTP 403이었다. 캡처는 로컬 DEV 빌드 기준이며 공개 화면 확인은 독립 검수에 남긴다. 운영 반영 보류.
