# zae-vis Phase 5 · REVIEW

- [Issue #16](https://github.com/zae-park/zae-park.github.io/issues/16) · [DEV](https://zae-park.github.io/dev/2026/12/29/zae-vis-phase5-handoff/)
- 초안 1a7682a → 작업 등록 00cbe0c → [구현 9e13b4246ebdcc38de7ef58724f7626c2153a78a](https://github.com/zae-park/zae-park.github.io/commit/9e13b4246ebdcc38de7ef58724f7626c2153a78a)
- [원고](../../../source/_drafts/zae-vis-phase5-handoff.md) · [설계](../../figure-design/zae-vis/phase5.md) · [공용 Figure 기반 생성기](../../../tools/figures/zae-vis-phase5/generate.mjs) · [실제 캡처 39장과 검사 데이터](../reviews/phase5/README.md)
- 독립 검수와 사용자 승인 대기. main, 기존 승인 글, 엔진 동작, 테마, 확대 UX 유지. 프로젝트 등록 데이터만 추가해 기존 검사의 대상으로 삼았다.

## 근거와 편집 판단

Phase 4의 Context 조회에서 시작해 가상 가격표의 판본 변경, 두 창의 저장 경합, 이전 권한의 지연 요청, 수락 응답 유실 순으로 문제를 좁혔다. 원고 각주 1–3의 설계와 구현, 동시 수락·롤백·불확실 상태 테스트를 대조했다. 재시도에는 원문 보존, 동일 키, 재승인과 현재 조건 확인이 모두 필요하다. 외부 작업 취소까지 보장하지 않는다.

각주 4의 합성 배송비 과제 명세와 운영자 기록을 대조했다. 입력 다섯 건을 두 조건식으로 재계산하니 5000에서만 예상값 0이 가정한 오식에서 500으로 바뀐다. 실제 결함이나 경계값 자율 발견으로 서술하지 않았다. Git 변경과 테스트 재현은 기존 독립 검수 결과를 인용했다. 이번 편집에서 모델 호출이나 zae-vis 실험을 새로 수행하지 않았다. 원본 DB 삭제, 제품 호출의 운영자 관측 의존, 직접 MCP·무인 연동 미입증을 명시했다. 각주 5의 프로젝트 CI와 블로그 배포를 구별한다.

## 시각 검수

로컬 DEV 빌드를 Chromium에서 렌더링하고 본문 전체와 네 그림을 확인했다. 초기 검사에서 붙어 있던 이미지와 캡션을 별도 문단으로 분리했다. 본문 재독 후 프로필 소개와 조사를 다듬고 다시 빌드해 12개 조합을 재확인했다.

1. 메모와 검수표의 기준축을 나눴다. 320px에서도 v3, 통과·대기, 고정 근거가 각 행에서 구별된다.
2. 제안 행의 A와 수락 행의 B가 같은 축에 놓이고 번호가 대응한다. 빨간 점선은 시간축과 한 번 교차하되 글자를 건드리지 않고 거절 기호에서 끝난다. 가상의 지연 요청임을 캡션에 명시했다.
3. 조회 결과 세 갈래의 화살촉이 문구와 겹치지 않는다. 하단 재시도 칸이 넓어 중앙 분기의 화살표를 따라 읽어야 한다. 빨간 중단 칸에는 나가는 선이 없다.
4. 각 제품에서 사용자에게만 화살표가 향한다. 기존 두 점을 포함한 다섯 점이 좁은 화면에서도 분리된다. 색에 의존하지 않도록 누적 수와 캡션을 병기했다.

본문 폭 720/350/320px에서 최소 글자는 각각 27/13.125/12 CSS px다. 본문 가로 넘침과 Phase 5 경고는 없었다. 확대 시 원본 SVG가 유지되며 한 화면을 벗어난 부분은 이동해 확인했다. 모바일 360px 터치 에뮬레이션에서 네 건 모두 360→880px, 이동 −141px, 닫기 후 위치 복원과 키보드 재진입을 확인했다. 실물 단말 검사는 하지 않았다.

## 자동 검사

로컬에서 아래 순서로 통과했다. core 24건, 본문 26개 그림 × 3개 폭의 78건을 확인했다. 기존 zae-engine 모바일 글자 크기 경고는 유지했다. 최종 문구 교정 후 빌드와 정적 검사, article-review의 해당 글 검사 및 터치 검사를 반복했다.

```sh
node --test tools/figures/core.test.mjs
/tmp/v/bin/python tools/figures/runtime-check.py /tmp/engine
node tools/figures/runtime-compare.mjs
node tools/figures/zae-vis-phase5/generate.mjs
node tools/figures/verify-generated.mjs
node tools/figures/validate.mjs
node tools/figures/manifest.mjs
node scripts/render-diagrams.mjs
npm run build:preview
BLOG_PREVIEW=1 npm run check
node tools/figures/math-review.mjs
node tools/figures/article-review.mjs
node tools/figures/viewer-review.mjs
node docs/handoff/reviews/phase5/check-touch.mjs
```

## DEV 배포

[Blog Pages #341](https://github.com/zae-park/zae-park.github.io/actions/runs/52478225006) · 구현 SHA 일치, build 및 deploy success. GitHub API로 Pages 산출물 18125983477과 figure-review 18126254313 등록을 확인했다. 작업 환경의 프록시에서 공개 URL 연결(HTTP CONNECT 403)과 산출물 다운로드를 차단해 운영 URL에서의 응답 및 배포 파일 대조는 확인하지 못했다. 독립 검수 시 위 DEV 링크에서 재확인한다. 이후 인계 전용 커밋은 배포 대상에서 제외한다.

## 독립 검수 보완 R2 · REVIEW

- 기준 67f4614 → 등록 141c4bb → [구현 aded75d14dcfce2d90594d2b0c08dda5330126c7](https://github.com/zae-park/zae-park.github.io/commit/aded75d14dcfce2d90594d2b0c08dda5330126c7)
- [DEV](https://zae-park.github.io/dev/2026/12/29/zae-vis-phase5-handoff/) · [새 캡처 42장 및 측정](../reviews/phase5/r2/README.md) · [보완 요청](../reviews/vis-phase5-independent-r2.md). 위 #341 자료는 이전 버전의 기록이다.

가격표 v4의 재검사에서 데이터 오류와 검수 통과를 구분하고 확인 가능한 근거 버전, 전 기준 통과, 차단 사유 해소까지 연결했다. Phase 1 Task와 Phase 4 Context를 프로필별 Task·명령 권한으로 연결했다. 제품은 JSON만 반환했다. 승인된 도구가 Git과 TaskClient를 다루고, 수락 뒤 원본 SHA와 남은 작업으로 B 요청문을 구성한 과정을 복원했다.

1. 첫 그림 SHA-256 fdb51cbe85fa60219f7e8f00f26129029f779761c2a503d898543023f9d1d1db 유지.
2. 담당 유지·해제는 상태 열로 옮겼다. 고정된 두 기록과 점선의 거절 경로가 분리된다.
3. 조회 불가 아래에만 재시도 칸을 두었다. 기록 보존과 성공 시 재조회를 구분하고 만료·거절·철회 결과는 캡션에서 설명했다.
4. 수락 → 요청문 → 제품 응답 → 5건 재검사와 근거 등록 → 완료 → 사후 재현 순서를 확인했다. 제품 응답은 등록 단계에 연결된다. 320px에서도 화살촉과 제품명 사이 여백을 확인했다.

공용 코드 변경 없이 Phase 5 표시용 span에만 data-no-zoom을 적용했다. Chromium의 밝은·어두운 테마 × 1440/390/360px에서 아이콘의 빈 alt와 인접 텍스트, role·tabindex·aria-haspopup·aria-label 부재, 클릭·탭 시 모달 미실행을 확인했다. 확대 대상은 네 개다. 각 그림의 확대·이동·닫기, 스크롤과 포커스 복원 및 키보드 재진입 24건 통과. 데스크톱 단일 확대에서 일부 그림이 화면 안에 들어와 이동량이 0이었으므로 네 번 확대 후 재검사했다. 방향키 60px, 모바일 터치 141px 이동을 확인했다. 기존 뷰어는 다크 모드에서도 흰 배경을 사용한다. 모바일은 에뮬레이션이다.

위 명령 중 로컬에서 생성기, core 24건, verify-generated, validate, manifest, render-diagrams, build:preview, BLOG_PREVIEW=1 npm run check, math-review, article-review, viewer-review를 재실행했다. 본문 720/350/320px의 Phase 5 검사 12건 오류·경고 없음. 추가 동작 검사는 저장소 루트에서 `node docs/handoff/reviews/phase5/r2/check.mjs`로 실행했다.

[Blog Pages #342](https://github.com/zae-park/zae-park.github.io/actions/runs/52523735543) build 및 deploy success. 공개 URL 직접 확인은 환경 프록시 403으로 보류했다. 캡처는 로컬 DEV 빌드 기준이며 독립 재검수와 사용자 승인을 기다린다.
