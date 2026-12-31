# Issue 21 자체 검수

[구현 d535a5f](https://github.com/zae-park/zae-park.github.io/commit/d535a5f3f8e9946ab7c75b2f5ec08b2d66c161e2) · [기존 36개 대응표, DEV 링크, 크기별 비교와 판정](figures.md) · [최종 원고 848a249](https://github.com/zae-park/zae-park.github.io/commit/848a249e6fa4dfba85f692567cbf5932a08dda6b) · [CI #370](https://github.com/zae-park/zae-park.github.io/actions/runs/52949283152)

## 원고를 따라 읽을 때 확인할 점

1. **Memory**에서 같은 백업 작업의 기록을 질문별로 읽는다. 여섯 관점 중 사건과 미검증 원인을 섞으면 복구 테스트가 불필요해 보인다. F3은 후보만 관리 항목으로 연결한다. 마지막 WAL 제안에서 조회와 승인, 담당 변경에 필요한 조건을 분리했다. 구현 범위를 넘는 자동 인계는 주장하지 않는다.
2. **Evolution**에서 모르는 값과 모호한 뜻을 구분했다. K-014의 미상 필드를 조회하는 것, Agent의 의미를 결정하는 것, 변경 계획을 승인하는 것은 별개다. A와 B의 의미 두 개, C의 보류, D의 추가 순서로 읽으면 된다.
3. **Phase 1**에서 같은 실행의 정정과 다른 실행의 등록, 시점, 동시 수정, 인계, 재시도를 거쳐 저장한 원본을 다시 찾아가는 순서를 유지했다. [검사 표](guard-320.png)에서 두 번호가 맞아도 Lease와 명령 검사가 남는다. Project A 노트와 녹음의 가져오기 재개, Explorer의 원본 탐색, Event와 파일 버전의 선택적 이동, Project B까지 보존하는 스냅샷과 실행 제한을 연결했다. 당시 화면을 입증할 별도 시안을 확보하지 않아 새 Explorer 화면은 만들지 않았다.
4. **Phase 2**에서 원문에 없는 95%와 합성 UI의 sample, size, 42를 구별했다. 작은 캡처 위에 설명을 두고 두 영역은 세로로 읽게 했다. 원본 링크는 그대로 열 수 있다. 정밀도와 재현율은 [PC](math-1280.png), [모바일](math-320.png), [다크](math-dark-320.png)에서 각각 한 식으로 읽힌다. 가상 계산과 24건 고정 응답 평가, 실행 승인과 적용의 구분을 유지했다.
5. **Phase 3**의 [권한 표](roles-320.png)는 가상 예시다. 정확도 정정과 새 사실 CREATE 제안을 분리했다. [검증 표](clients-320.png)는 당시 [계약](https://github.com/zae-park/zae-vis/blob/9aa151cc/docs/v2/adr/0019-agent-contract.md), [권한 검사](https://github.com/zae-park/zae-vis/blob/9aa151cc/backend/src/zaevis/interfaces/agent_access.py), [실제 클라이언트 테스트](https://github.com/zae-park/zae-vis/blob/9aa151cc/backend/tests/test_agent_interop.py), [종료 기록](https://github.com/zae-park/zae-vis/blob/9aa151cc/docs/v2/phase3-exit.md), [제품 등록 범위](https://github.com/zae-park/zae-vis/blob/9aa151cc/docs/v2/capabilities.md)를 대조했다. Inspector와 MCPorter에서 같은 요청 키로 서로 다른 Receipt, 재시도 때 같은 결과, 한쪽 회수 후 다른 쪽의 제안 가능성을 확인한 기록이다. Codex CLI와 Claude Code는 설정과 연결 범위에 한정했다. 이 편집에서 제품 실행을 새로 재현하지 않았다.
6. **Phase 4**의 필수 정보는 접근 범위와 일관된 조회 시점으로 나누었다. 선택 자료는 8,192−7,900=292 바이트에서 400을 제외하고 200을 포함한다. UTF-8 크기와 모델 토큰은 구분한다. F4는 계획을 다시 판단할 때, F5는 새 세션에서 다시 열 작업을 찾을 때 읽는다.
7. **Phase 5**는 가격표를 설명용으로 두고 배송비 과제에서 일반 2건과 경계 3건의 파일 관계를 보여 준다. 5,000에서 배송비가 0이라는 값으로 비교 연산의 차이를 확인한다. [원자료와 당시 재현 근거](../../../figure-design/zae-vis/series-followup-r1/README.md)는 사용자 중계와 사후 검증을 분리한다. 새 제품 호출이나 실험 수치 추가는 없다.

## 참조와 구현

[승인본](https://github.com/zae-park/zae-park.github.io/tree/d1609dab21290bad600197e483dceaf0ccd102be/docs/figure-design/zae-vis/series-followup-r1)의 SVG 10개와 실제 UI 발췌 4개는 바이트 단위로 일치한다. 비교 이미지 왼쪽은 승인 PNG, 오른쪽은 Chromium 게시 화면이다. 글꼴 렌더러와 1px 테두리 차이가 있다. 본문에 한정한 picture와 상대 경로를 사용한다. 뷰포트 640px 이하에서 모바일 원본을 고르며 기존 확대 창은 currentSrc를 사용한다. JS가 없으면 그림 자체가 남고 링크는 PC 원본으로 연결된다.

이전 가운데점 포함 SVG 16개 중 5개는 R1이 대체했다. 나머지 11개는 원본 SVG에서 구두점만 바꾼 별도 v21 파일이며, Memory F3의 하단 문구와 작은 글자도 별도 파일로 조정했다. Phase 2 F5와 Phase 5 F1–3은 외부 폭 상한만 600px로 줄여 데스크톱 최대 글자가 각각 29→24.1, 29.5→24.6px가 된다. 같은 모바일 폭의 기존 글자 비율은 유지했다. [원본과 게시 파일 SHA-256](assets.sha256).

## 자동 검사와 실제 화면 검수

- 로컬 npm install, 운영 경로 빌드와 검사, DEV 빌드와 검사, core 테스트 24개 통과. 공통 math-review는 등록 프로젝트만 순회해 Phase 2를 다루지 않는다. 별도로 본문 안의 두 KaTeX 식과 실제 크기, 줄바꿈을 확인했다. 등호 뒤에서 끊기던 식은 TeX 그룹으로 묶었다. 280px에서 결과 열이 가려지던 두 표는 번호 순서와 제품 버전을 본문에서 설명하도록 고쳤다.
- [변경 전](before.json)과 [변경 후](after.json) 행은 글 번호, 표시 폭, 테마, 이미지 순번, 실제 파일, 테두리 안쪽 폭, 최소 및 최대 CSS px다. 번호 0부터 Evolution, Memory, Phase 1–5 순서다. Phase 1 표 전환 후 35개 Figure, UI 각 두 컷을 따로 세면 이미지 37개다. 5개 폭 × 2개 테마에서 370건의 이미지 로딩, 가로 넘침, 확대 원본, 키보드 확대와 이동, 닫기와 위치 복원을 확인했다. 320px 본문 다크에서는 핀치와 드래그 후 위치가 바뀌는지 확인하고 Escape로 닫았다. 핀치 직후 지연 없이 연속 탭한 첫 자동화에서는 포커스 대기가 만료됐다. [별도 검증](dark.mjs)에서 280px 본문의 글별 마지막 그림에 핀치 후 450ms 간격을 두고 닫기 탭과 포커스 복원을 확인했다. 실기기 검증은 아니다.
- [다크 원고](dark.json)에서 수식은 PC 16.15px와 모바일 15.2px다. [무스크립트 검사](static.json)는 로컬 두 경로의 7편 × 5폭에서 순번, alt, 캡션, 로딩, 시리즈와 원본 링크를 확인했다. [SVG 글자 상자 검사](ink.json)는 원점이 다른 뷰박스를 포함해 37개 SVG의 641개 text를 검사했다. 경계 밖 상자는 없었다. 인접 행의 폰트 상자가 2–4 단위 겹치는 19쌍은 실제 글자와 선을 캡처에서 다시 확인했다. 추가로 단일 기준선에 있는 18쌍은 Canvas 글리프의 세로 간격이 2–16 단위였다. 변환이 있는 Memory F3의 후보 두 줄은 [화면](after/1-720-light-3.png)으로 판독했다. 글자끼리 붙거나 화살촉이 글자를 가리는 모습은 발견하지 못했다.
- 모바일에서는 R1 하단 설명이 280px에서 9.5–10.3px까지 작아진다. 보존한 기존 도식의 일부 주석은 4.3px까지 작아진다. 전체 흐름은 기본 화면에서, 작은 주석과 UI의 상세 필드는 확대해서 읽도록 한다. 라이트와 다크에서 그림 내부의 승인된 배경색은 같다. 캡처는 모두 로컬 빌드 기준이며 실제 공개 DEV 확인과 별개다.

## 추가 점검

- [등록 검사 결과](phase5-registered.json)는 Phase 5에 한정한 article-review 실행이다. 등록 검사에서는 모바일에서도 img.src가 가리키는 PC SVG로 최소 크기를 추정한다. F4의 390/360px 뷰포트 경고는 각각 6.81/6.22px다. 실제 currentSrc는 모바일 SVG다. 본문 폭 350/320px에서 11.9/10.9px로 측정했다. 기존 Evolution F1은 PC에서도 최소 11.1px로 작아 확대 판독을 권한다.
- [7편의 본문 구조와 수식, 각주 링크](prose.json)를 검사했다. Phase 2의 영문 괄호 뒤 강조 표식이 그대로 보이던 문제를 수정했다. [PC](candidate-1280-light.png)와 [모바일](candidate-320-dark.png)에서 지식 후보만 강조된다. 전체 본문과 문단별 캡처 경로는 각 글의 대응표에 연결했다.
- 브라우저는 Linux Chromium 156.0.8078.79이다. 자동 검사는 화면을 대신 판정하지 않는다. 그림의 위치와 설명, 확대 시 어느 요소를 읽을지에 대한 판단은 대응표에서 별도로 확인한다.

## 재현 순서

저장소 루트에서 실행한다. preview를 /dev에 연결한 임시 폴더와 dist를 별도 터미널에서 각각 8021, 8022로 연다. before는 d1609da의 preview로 같은 8021 주소에서 check.mjs before를 실행한 결과다. 비교표 생성은 Python과 Pillow가 필요하다.

```sh
export CHROMIUM_PATH=/usr/bin/chromium
q=docs/handoff/reviews/vis21
npm install
npm run build:preview && BLOG_PREVIEW=1 npm run check
npm run build && npm run check
node --test tools/figures/core.test.mjs
node tools/figures/math-review.mjs
sha256sum -c "$q/assets.sha256"
t=$(mktemp -d)
ln -s "$PWD/public-preview" "$t/dev"
python -m http.server 8021 -d "$t" &
python -m http.server 8022 -d dist &
node "$q/check.mjs"
node "$q/static.mjs"
node "$q/dark.mjs"
node "$q/prose.mjs"
node "$q/candidate.mjs"
node "$q/ink.mjs"
python "$q/index.py"
```
