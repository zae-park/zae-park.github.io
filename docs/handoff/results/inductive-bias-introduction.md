# Inductive Bias 개론 · REVIEW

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
