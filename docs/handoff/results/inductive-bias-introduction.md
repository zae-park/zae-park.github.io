# Inductive Bias 개론, DONE

[최신 R10 본문 및 링크 검수와 캡처](../reviews/ib/r10/README.md) ; [독립 검수 PASS](../reviews/inductive-bias-introduction-independent.md)

[최종 그림별 비교와 판독 근거](../reviews/ib/compare/README.md), [슬라이더 검수와 캡처](../reviews/ib/interactive/README.md) · R3–R5 결과는 이 문서 마지막 절에 기록했다.

**최종 도입부는 맨 아래 사용자 수정 기록을 따른다. 이전 비교 유지 결정은 폐기했다.** 초회 자료는 [c8ba7a4](https://github.com/zae-park/zae-park.github.io/tree/c8ba7a4222bc6c5c3cec632ab869204de31ca874/docs/handoff/reviews/ib)에서 확인한다.

[Issue #18](https://github.com/zae-park/zae-park.github.io/issues/18) · [DEV](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/) · [원고](../../../source/_drafts/inductive-bias-introduction.md) · [생성기](../../../tools/figures/inductive-bias/generate.mjs) · [근거와 캡처 78장](../reviews/ib/README.md)

기준 2482e13 → 작업 등록 a1cd1a3 → [구현 416e06216c8d2a5245a2913b2e111eb39d2d7fbc](https://github.com/zae-park/zae-park.github.io/commit/416e06216c8d2a5245a2913b2e111eb39d2d7fbc). 승인된 게시물, 테마, 확대 UX와 엔진 구현은 유지하고 검사 대상 등록 데이터만 추가했다.

## 원고 자체 검수

최신 요청이 인계 문서의 도입부 제외 결정을 대체했다. 기초 단계와 임의의 k에 대한 귀납 단계를 표본 관측과 구분한 다음 세 점의 문제로 돌아간다. ERM → 제한과 선호 → 위치 가정 → 최적화의 암묵적 선택 → 비교 설계 순으로 읽었다. 동일한 관측 오차에 대한 반례와 단위·표현에 따른 L2 선호, 이동 경계와 보폭, 분리 가능하고 절편이 없는 선형 로지스틱 GD의 조건을 확인했다. 수학적 계산, 문헌의 결과, 제안한 실험을 구별했다. #18 v4의 원 논문 여섯 편을 각주와 설계표에 연결했다. 네트워크 제한으로 원문 재열람은 하지 못했다. 외부 인용 대조는 독립 검수에서 재확인한다.

[설계표](../reviews/ib/plan.md)의 반례와 출력값은 [직접 계산](../reviews/ib/examples.mjs)과 생성기 검사로 대조했다. 합성 실험의 위치 범위는 설계 예시다. 학습 실험이나 성능 측정을 하지 않았다.

## 시각 검수

본문 폭 720/350/320px, 라이트·다크 전체 페이지와 기본·확대 캡처를 확인했다. 독립 검수 전 자체 평가다.

1. 축 범위 안에 두 끝점과 4, 16이 들어간다. 관측 구간 안의 작은 차이는 320px에서 작게 보이므로 0.5의 계산을 본문에 병기했다.
2. 점 위치는 동일하고 허용 띠와 한 후보를 감싼 고리가 구분된다. 거리는 오차로 읽지 않도록 설명했다.
3. 6→4 노드와 24/12/12 연결을 확인했다. 아래 색 범례는 오른쪽 창의 상대 위치다. 완전 연결 교차부가 좁아 개별 선 추적은 확대가 편하다. 방향은 위 입력에서 아래 출력으로 명시했으며 선 교차점에는 노드나 화살촉이 없다.
4. 중심 30과 90, 마스크의 세로 정렬을 확인했다. 오른쪽 점선 길이를 줄여 분류 문구와 분리했다.
5. 동일 축척에서 여섯 점, 수직 경계, 양쪽 점선, 기울어진 경계가 구분된다. 양쪽 점까지 거리 1과 전체 폭 2를 구분했다. 최적화 궤적은 그리지 않았다.
6. 첫 검사에서 ID 표본 수와 OOD 제목 사이 중첩을 발견해 패널 간격을 늘렸다. 재검사에서 3모델 × 4표본 수 × 2분포의 빈칸과 미측정 표기가 분리됐다.

장식용 화살표가 필요 없는 설계라 글자와 화살촉 간섭은 없다. 최소 표시 글자는 26.4/12.83/11.73 CSS px다. 다크에서도 도표는 흰 배경을 유지한다. 확대 후 실제 이동량은 모바일 141px, 데스크톱 60px였다. 닫기 후 스크롤·포커스 복원 및 키보드 재진입을 확인했다. 실물 단말 검사는 하지 않았다.

## 자동 검증과 재현

로컬 Chromium에서 아래 검사 통과. 첫 manifest 실행은 초안 저장 전이라 실패해 저장 후 재실행했다. core 24건, 기존 포함 인라인 96건, 개론 18건 오류·경고 없음. 기존 엔진 시리즈의 모바일 글자 경고는 유지했다. 초회에 가로 스크롤이 필요했던 ERM, 로지스틱 손실, SVM 식을 두 줄로 수정한 후 재빌드했다. KaTeX 82개, 표시 수식 9개. 최종 개론 인라인 18건 및 두 테마 36건에서 본문 가로 넘침과 표시 수식 내부 가로 스크롤이 없었다.

```sh
npm install --offline --no-save --no-audit --no-fund
node --test tools/figures/core.test.mjs
/tmp/v/bin/python tools/figures/runtime-check.py /tmp/engine
node tools/figures/runtime-compare.mjs
node tools/figures/inductive-bias/generate.mjs
node tools/figures/verify-generated.mjs
node tools/figures/validate.mjs
node tools/figures/manifest.mjs
node scripts/render-diagrams.mjs
npm run build:preview
BLOG_PREVIEW=1 npm run check
node tools/figures/math-review.mjs
node tools/figures/article-review.mjs
node tools/figures/viewer-review.mjs
node docs/handoff/reviews/ib/examples.mjs
node docs/handoff/reviews/ib/check.mjs
sha256sum -c docs/handoff/reviews/ib/sha256.txt
```

로컬 경로는 환경의 고정 upstream checkout 및 가상환경에 대응한다. Chromium은 CHROMIUM_PATH=/usr/bin/chromium을 사용했다. #19는 독립 승인 후에만 시작한다. 기존 심화 8종을 유지하고 입력 5개·출력 3개인 예시와 개론 6개·4개의 차이를 설명한다. main 반영은 별도 승인 대상이다.

## DEV

[Blog Pages #348](https://github.com/zae-park/zae-park.github.io/actions/runs/52687460769)의 head SHA는 위 구현과 일치하고 build/deploy 모두 성공했다. [Pages 배포 상태](https://api.github.com/repos/zae-park/zae-park.github.io/deployments/8950929723/statuses) success. 배포 기본 URL과 로컬 DEV 빌드의 경로를 대조했다. 이 환경에서 공개 글 직접 요청은 재시도해도 HTTP 403이었다. 독립 검수 때 공개 DEV의 DRAFT, 각주 및 6개 확대 동작을 확인한다. 인계 자료만 추가하는 커밋은 배포하지 않는다.

## 독립 검수 보완 · REVIEW

- [검수 지적](../reviews/inductive-bias-introduction-independent.md) · 기준 3bf92e8 → 작업 등록 및 범위 정리 9675746 → [구현 8e5c7e3a712d49569051b7233ae6b94836c547af](https://github.com/zae-park/zae-park.github.io/commit/8e5c7e3a712d49569051b7233ae6b94836c547af)
- [DEV 원고](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/) · [갱신한 캡처 78장](../reviews/ib/README.md) · [원고 및 여섯 SVG 해시](../reviews/ib/sha256.txt)

**R1.** [작업 지침](../tasks/inductive-bias-introduction.md)에 이 대화에서 직접 받은 후속 요청의 해당 문단을 인용했다. 수학적 귀납법의 두 단계와 유한 관측으로부터의 일반화 차이를 두 단락으로 줄이고 바로 세 점 예제로 연결했다. 기존 문헌 여섯 편과 핵심 주장, Figure 1–4의 원본은 유지했다. 원문 대조 결과는 앞선 독립 검수 기록에 근거한다.

**Figure 5.** 두 경계와 여섯 점의 좌표·축척을 고정하고 (0.2, 1)에 빈 마름모를 추가했다. 두 점수 0.2와 −0.3은 부호가 다르며 정답은 부여하지 않았다. 좁은 화면에서도 마커가 두 경계에 닿지 않는다.

**R2.** Figure 6에서 공통 0–127 축을 사용했다. 학습과 독립 ID는 중심 허용 범위 20–49 안의 서로 다른 예시 30과 42, OOD는 80–109 안의 90이다. 동일한 가중치에서 두 고정 평가 세트로 분기한다. 최초 렌더에서 모델 상자와 ID 음영이 겹쳐 간격을 넓히고 화살촉을 행 제목 바깥에 맞췄다. 표본 500개 예시와 캡션을 함께 확인했다. 기본 계획은 3종 × 4수준 × 10시드 = 학습 120회, 평가 240회다. 정확도와 macro F1은 평가할 항목이며 미측정 상태다.

**재검증.** 위 실행 목록 중 core 24건, 생성 재현·SVG 검사·manifest, 다이어그램 렌더, preview 빌드와 정적 검사, math-review, examples, check.mjs, SHA 검증을 로컬에서 재실행했다. article-review는 로컬에서 #18 대상으로 좁혀 18건 오류·경고 없음을 확인했다. 수식 85개, 표시식 9개 가로 넘침 없음. Chromium의 밝은·어두운 화면에서 720/350/320px 본문 및 확대 이미지를 열어 확인했다. 여섯 그림 36건 모두 확대, 이동, 닫기와 읽기 위치 복원이 동작했다. 모바일은 터치 에뮬레이션으로 141px, 데스크톱은 확대 후 경계까지의 여유에 따라 약 24.6–60px 이동했다. 실물 단말과 독립 재검수는 남아 있다.

[Blog Pages #349](https://github.com/zae-park/zae-park.github.io/actions/runs/52701060267)의 구현 SHA 일치 및 build/deploy 성공을 확인했다. 공개 URL 요청은 재시도해도 HTTP 403이었다. 캡처는 로컬 DEV 빌드 기준이다. 독립 재검수에서 공개 글을 다시 확인한다.

## 사용자 수정 · 도입부 삭제

[구현 b0eb8d5](https://github.com/zae-park/zae-park.github.io/commit/b0eb8d5cd55eacf109a380026ba7a33700fca8e5). 사용자의 삭제 요청에 따라 수학적 귀납법 비교와 증명 단계를 모두 제거했다. 학습 오차가 같은 두 모델에 대한 질문에서 바로 세 점으로 이어진다. 이전 도입부 유지 지침은 무효다. 본문 나머지와 SVG 6개는 그대로다.

DEV 빌드와 정적 검사, math-review(수식 79개), ib/check.mjs(라이트·다크 36건), SHA 검증 통과. 생성 HTML에서 비교 문구 부재와 캡션 여섯 개를 확인하고 [모바일 도입부](../reviews/ib/light-360-page.png)를 직접 검수했다.

[Blog Pages #350](https://github.com/zae-park/zae-park.github.io/actions/runs/52739868084) build/deploy 성공. 캡처는 로컬 DEV 기준이다.

## R3–R5 추가 수정 (이전 기록)

[구현과 변경 파일 전체](https://github.com/zae-park/zae-park.github.io/commit/b34fd97fee3efb3aa9e629b156c9a936b232d707) · [DEV](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/) · [#351 build 및 deploy 성공](https://github.com/zae-park/zae-park.github.io/actions/runs/52750824463). Pages deployment 8958688046 성공. 공개 URL 직접 검사는 재시도에도 HTTP 403, Chromium ERR_TUNNEL_CONNECTION_FAILED 및 공유 브라우저 탐색 실패로 미완료다. 독립 검수 시 공개 주소에서 슬라이더, 초기화와 기본값 확대를 재확인한다.

- [F1 조작](../reviews/ib/interactive/README.md)에서 a를 바꾼 뒤 F2에서 같은 세 후보를 비교하도록 본문과 캡션을 연결했다. 직선과 a=−0.1, 0.5의 x=4 예측은 4, 1.6, 16이다. 선형 제약은 직선만 남긴다. 고정 단항식 기저의 계수 제곱합은 1, 0.74, 6.5라서 세 후보 중 두 번째를 선호한다. 전체 함수 공간의 최적해로 해석하지 않는다. 좁은 화면에서도 허용 여부와 막대가 같은 후보 행에 있고 숫자가 분리된다.
- R5에 따라 연산은 convolution, 모델은 CNN으로 구분했다. F3·6 영문 라벨과 연결선 간섭이 없고 F4·5 원본은 유지했다. ‘만점인데, 왜 학습은 계속될까?’에서 분류 정확도와 로지스틱 손실을 구별했다. 수학적 귀납법 비교는 재삽입하지 않았다.
- [검수 자료](../reviews/ib/README.md)는 로컬 Chromium 결과다. production 및 preview 빌드와 정적 검사, Figure 코어 24건, 생성물 재현, validate, manifest, 본문 및 뷰어 검사를 통과했다. 수식 90개, 이 글의 인라인 18건에 오류·경고 없음. 다른 글의 기존 작은 글자 경고는 남아 있다. 두 테마에서 6개 그림 × 3개 폭의 확대·이동·닫기와 포커스 복귀를 확인했다. 모바일은 실제 기기 대신 터치 에뮬레이션을 사용했다.

### 재사용 범위와 스킬 제안

글의 interactive_figures 목록에 cubic-family를 지정한다. Figures.astro가 허용된 로컬 템플릿과 어댑터를 선택하고 enhance.js가 준비에 성공하면 정적 링크에 확대 기능을 남긴다. 수식 처리는 cubic.js에 격리했다. 다른 차트는 전용 템플릿과 어댑터 등록이 필요하다. 별도 임시 빌드에서 다른 제목과 경로의 reuse-demo 글에 같은 SVG와 키를 넣고 [루트 경로 검사](../reviews/ib/interactive/root.mjs)로 Home 입력과 원본 확대를 검증했다. 실제 production 빌드에는 이 초안과 전용 그림이 없었다.

공통 스킬은 변경하지 않았다. 다음 세 항목만 추가할 것을 제안한다.

- design-figure에서 조작의 목적, 고정할 축과 관측값, 초기값·범위·단위, 정적 대체 화면과 확대 대상을 명시한다.
- create-figures에서 선택한 글에만 신뢰된 어댑터를 넣고 초기화가 끝날 때까지 정적 그림·대체 텍스트·캡션을 보존한다.
- review-post에서 경계값과 일치점, 키보드·터치·초기화, JS 비활성, 두 테마와 확대, 운영 빌드 격리 및 실제 배포 URL 검사를 분리해 기록한다.

## R6–R8 및 후속 요청, REVIEW

[8f0fe7b](https://github.com/zae-park/zae-park.github.io/commit/8f0fe7bce57da00cd64200a5c4bb60ebe52fe921)에서 연결과 용어를 다듬고 [#354](https://github.com/zae-park/zae-park.github.io/actions/runs/52769248645)를 배포했다. 후속 요청으로 [e52de49](https://github.com/zae-park/zae-park.github.io/commit/e52de497f6c328c907f738740fe3720ab3f39e27)에서 세 함수의 선택, 정답의 이동 여부, 마진과 예측의 비교를 재구성했다. [#355](https://github.com/zae-park/zae-park.github.io/actions/runs/52795021954) build와 deploy 모두 성공했다.

이전 원고는 두 평가 범위를 명시했지만 새 표본과 새로운 분포를 구별해야 하는 이유를 짧게 다뤘다. 수정본은 42와 90의 예시로 앞부분만 보는 모델이 ID에서 성공할 수 있음을 설명한다. 고정할 요인, 결과별 해석과 위치 이외의 변화로 결론을 확대할 수 없는 이유를 보강했다. 실험 수치는 추가하지 않았다.

[실제 캡처 및 조작](../reviews/ib/README.md), [그림별 전후 비교](../reviews/ib/compare/README.md), [기본 속성 기준 경고](../reviews/ib/inline.json), [CSS 실측](../reviews/ib/visual-audit.txt). 로컬에서 npm run build:preview 후 최종 눈금과 문구를 반영한 SVG 두 파일을 preview에 동기화하고 BLOG_PREVIEW=1 npm run check 통과. CI는 최종 커밋에서 다시 빌드했다. node --test tools/figures/core.test.mjs 24건, tools/figures 아래 verify-generated, validate, manifest, math-review, article-review 스크립트가 통과했다. 모바일 경고는 F2의 반응형 크기와 F3, F6의 영문 제목을 구분해 검토했다. docs/handoff/reviews/ib 아래 visual-audit.mjs, check.mjs 36건, interactive/check.mjs 12조건을 실행했다. 첫 전체 화면 캡처 시간 초과 후 대기 한도를 늘려 재실행했다.

[공개 DEV](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/)는 LIVE_URL을 지정한 재시도에서도 ERR_TUNNEL_CONNECTION_FAILED가 발생했다. 독립 검수에서 공개 주소의 슬라이더 및 확대, 그림만 보고 두 기준의 예측과 마진 차이를 구분할 수 있는지 확인한다. #19는 대기하며 main은 변경하지 않았다.

## R9, Figure 4 위치 표시

[구현 865baf8](https://github.com/zae-park/zae-park.github.io/commit/865baf8ece3686c0ac36a2c4257ec5c607d4108b)에서 숫자 30과 90의 기준선을 68에서 65로 올리고 음영 상단을 64에서 75로 내렸다. 아래쪽 끝은 212로 유지했다. 21350ef와 비교해 source에서는 shift.svg만 바뀌었다. [전후 비교, 두 테마 확대, 글꼴과 여백 측정 및 재현](../reviews/ib/r9/README.md).

node --test tools/figures/core.test.mjs 24건 통과. tools/figures의 verify-generated.mjs, validate.mjs, manifest.mjs 통과. npm run build:preview 및 BLOG_PREVIEW=1 npm run check 통과. docs/handoff/reviews/ib/check.mjs 36조건, r9/zoom.mjs 12개 확대 영역과 r9/pixels.py 측정 통과. F3과 F6의 모바일 경고는 유지한다.

2026-12-30 17:14 UTC 기준 [#356](https://github.com/zae-park/zae-park.github.io/actions/runs/52797158345)이 실행기 미배정으로 queued, [#357](https://github.com/zae-park/zae-park.github.io/actions/runs/52798045898)은 동일 blog-pages 그룹에서 pending이다. 공개 DEV 반영 여부와 CI 성공은 미확인이다. 독립 검수 전 해당 실행의 build와 deploy 결과 및 공개 글의 Figure 4를 확인해야 한다.

## R10 개론과 심화 연결

83eedd7에서 제한과 선호의 작동 방식, 편향이 생기는 지점, 사전학습 사례를 연결했다. 합성곱과 상호상관의 인덱스 관례, 점별 계수와 벡터 기여의 차이, Figure 5 좌표계를 명확히 했다. 3a5f878에서 모바일 수식의 인덱스 줄바꿈을 바로잡았다. 승인 SVG 6개와 블록 수식 9개는 동일하다.

운영 및 DEV 빌드와 검사, 초안 격리, 수식 검사 통과. 720/350/320px 라이트·다크에서 그림 36건과 슬라이더 12조건을 확인했다. 로컬 DEV 및 임시 루트에서 심화 1/2 왕복 이동을 확인했다. [재현 방법 및 캡처](../reviews/ib/r10/README.md).
## 배포 확인

[DEV](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/) 배포 작업은 [#362](https://github.com/zae-park/zae-park.github.io/actions/runs/52869010114), [#363](https://github.com/zae-park/zae-park.github.io/actions/runs/52869175610) 모두 성공했다. 검수 환경에서 공개 URL 직접 요청은 HTTP 403으로 응답해 배포 후 페이지 내용은 별도 확인이 필요하다. 캡처는 로컬 DEV 빌드 기준이다.


## R10 독립 검수 결과

PASS. 공개 DEV 본문, Figure 1–6, slider, #19 왕복 링크 확인. 운영 배포 승인에 따라 게시 경로로 승격. 별도 운영 CI 상태는 release PR에서 확인한다.
