# #18 독립 검수 — 보완 후 재검수

- 검수 대상: `416e06216c8d2a5245a2913b2e111eb39d2d7fbc`, 검수 시 dev `c8ba7a4222bc6c5c3cec632ab869204de31ca874`
- [DEV #348 성공](https://github.com/zae-park/zae-park.github.io/actions/runs/52687460769), [공개 DEV 원고](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/), [작업자 검증 자료](ib/README.md).
- 독립 판정: **FAIL (범위 불일치 및 Figure 6 시각 전달력 보완 필요)**. 본문 전체 재작성은 불필요. 공개 main 배포 불가. #19는 대기.

## 본문 및 문헌
- PASS: 동일 학습오차 → 가설의 제한/선호 → 구조의 국소성 및 공유 → 변환과 과제의 관계 → 최적화의 암묵적 편향 → 검증 설계로 이어지는 독립 개론 흐름. 첫 예시를 결말에서 다시 연결하고 다음 심화 글의 질문을 예고한다.
- PASS: f(4)=4, g(4)=16, g(0.5)=0.6875, 계수 제곱합 1/6.5/0.74, 24/12/3 가중치, 24/12/12 연결, 1D logistic 미분, 2D 마진 1 및 대안 1/sqrt(1.25), 절편 없는 hard-margin 해를 원고 및 공개 화면과 대조했다. 합성곱 경계/stride, 순서와 이동 구별, 선형 분리/무정규화 GD 및 방향 수렴의 한정 조건 적절. 제안 실험을 실제 측정으로 주장하지 않는다.
- 원문 대조: [Mitchell](https://www.cs.cmu.edu/~tom/pubs/NeedForBias_1980.pdf), [Wolpert 원문 사본](https://people.sabanciuniv.edu/~berrin/cs512/reading/Wolp96.pdf) (DOI 직접 접근만 실패), [Cohen/Welling](https://proceedings.mlr.press/v48/cohenc16.pdf), [Vaswani et al.](https://proceedings.neurips.cc/paper_files/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf), [Soudry et al.](https://jmlr.org/papers/volume19/18-188/18-188.pdf), [Gunasekar et al.](https://proceedings.mlr.press/v80/gunasekar18a.html) 저자/제목 및 관련 주장 대조. 주요 오역 또는 정리의 과잉 일반화 발견하지 않음.
- **R1 범위:** 최초 hook 뒤 수학적 귀납법의 기초/귀납 단계 설명이 들어 있다. 이 세션에서 원민님은 비교를 빼고 이전 설계로 진행한다고 승인했고 task에도 명시되어 있다. 결과/CURRENT는 별도의 최신 요청으로 복원했다고 기록하지만 현재 인계에는 그 요청의 확인 가능한 근거가 없다. 별도 실제 후속 소유자 승인 근거가 있으면 인계의 상충 내용을 정정하고 짧은 설명을 유지할지 결정한다. 그렇지 않다면 기존 승인대로 비교 및 증명 예시를 없애고 동일 학습오차 질문에서 세 점 예제로 자연스럽게 잇는다. 새 Figure를 추가하지 않는다.

## Figure별 평가
공개 DEV의 실제 데스크톱 본문에서 720px Figure 1~6과 각각의 본문/캡션을 직접 시각 확인했다. Figure 6의 실제 뷰어 열기, 100→150% 및 닫기를 확인했다. 320px 라이트 Figure 1/2/3/4, 320px 다크 Figure 5, 350px 다크 Figure 6은 해당 커밋에 등록된 작업자 실제 캡처를 독립 눈검수했다. 현 세션에서 모바일 브라우저/핀치 직접 재실행, 모든 테마/너비 조합 및 전체 페이지 모바일 직접 재렌더는 하지 않았다. 해당 항목은 직접 모바일 재검수 필요.
1. **PASS** 두 계산 곡선과 관측점, 외삽 구간이 정확하며 읽기 순서 명확.
2. **PASS** 같은 후보 위치에서 허용 집합과 선호를 구분하고 점 거리에 오차 의미가 없음을 설명. 
3. **PASS** 완전 연결의 교차는 의도된 연결이며 노드로 표시되지 않는다. 국소성과 공유 차이, 24/12/3 및 범례 확인. 폰트 과대/겹침 발견하지 않음.
4. **PASS** 30→90의 위치, 마스크 정렬과 분류 판정 유지가 명료.
5. **PASS / 개선권고:** 6개 점, 경계, 마진, 축척과 범례 정상. 본문이 비교하는 미관측 입력 (0.2,1)을 다른 마커로 직접 표시하면 두 경계가 실제로 반대 예측을 낸다는 설명까지 Figure에서 전달 가능. 이 점에는 정답 레이블 부여 금지; 공간이 부족하면 작은 별도 설명 또는 캡션 활용. 기존 6점/경계/축척 변경 금지.
6. **FAIL / R2:** ID와 OOD 각각 3×4 빈칸을 반복하고 있음. 폰트 및 겹침 문제가 아니라, 훈련 위치와 평가 위치 차이를 그림만으로 이해하기 어렵고 두 분포에 대해 별도로 학습하는 것으로 오해될 수 있음. 승인된 실험 설계 개념·3 모델·4 표본 수준·미측정 원칙 유지. 0–127 공통 시간축에서 훈련/독립 ID 중심 범위 20–49와 OOD 80–109를 색/위치로 구분하고, 대표 합성 봉우리(계획 예시)를 배치. 3×4 모델·표본 조건은 한 번만 표시하고 동일 학습 모델을 ID/OOD에 각각 평가한다는 구조가 보이게 재설계. 시드 10개, 두 평가 데이터셋 고정, 정확도/macro F1 계획의 의미를 캡션 또는 본문에 명시. 기본 설계 기준 3×4×10 학습, 각 학습 결과를 두 평가 세트에서 평가(추가 비교 조건 제외). 미측정 성능 곡선/수치 금지. 캡션 및 인접 문장의 '각 칸에서 학습' 표현도 맞추어 정정.

## 복귀 조건
Codex가 #18의 R1/R2 및 Figure 5 개선을 범위 내에서 반영하고, 수정된 전체 본문을 다시 읽어 연결성·문헌·그림 값 확인. 수정된 생성 입력과 캡션/alt, 실제 라이트/다크 720/350/320px 및 확대 캡처, 자동 검사, DEV CI/배포 근거를 갱신해 REVIEW로 반환. 변경 없는 Figure 1–4는 유지. 공용 Figure 엔진/UX/테마/기존 포스트/main은 수정 금지. 독립 재검수 후 #19 진행 여부 결정. 이 기록은 작업자 자동 호출 또는 배포 승인 아님.


## 2026-12-30 독립 재검수 — PASS

- 대상: 최종 구현 `b0eb8d5cd55eacf109a380026ba7a33700fca8e5`, 검수 기준 dev `cc8ad5c2dd425f098e2e126ba2f341d6d81d2a21`. [DEV #350](https://github.com/zae-park/zae-park.github.io/actions/runs/52739868084) 완료/성공, head SHA 일치. [공개 DEV](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/) 직접 접속 및 최신 도입부/캡션/그림 확인.
- R1 **PASS**: 수학적 귀납법 비교와 증명 단계가 완전히 제거됐다. 동일 오차 질문 → 세 점 예제 → 가설 선택 정의로 연결된다. 기존 설명의 깊이와 수식, 마지막 심화편 연결이 유지된다.
- Figure 5 **PASS**: (0.2,1) 미관측 입력을 빈 마름모로 구별했고 수직선 점수 0.2, 대안 -0.3을 캡션에서 계산한다. 학습점 6개/축척/마진 그대로이며 정답을 부여하지 않는다. 모바일에서도 마커와 선이 닿지 않는다.
- R2/Figure 6 **PASS**: 공통 시간축에서 학습 및 독립 ID 중심 후보 20–49, OOD 80–109를 시각화. 학습된 모델의 가중치를 고정하고 두 평가로 분기한다. 모델 3종, 표본 4수준, 시드 10개, 학습 120회 및 평가 240회(추가 비교 제외) 정확. 실측값이나 성능 곡선 없이 계획을 설명한다. 화살촉, 음영, 축 및 글자 정렬 정상. 새 예시 문단(500개 CNN)도 Figure와 자연스럽게 연결된다.
- Figure 1–4 **PASS 유지**: SVG 변경 없음; 이번 모바일 320px 캡처와 최종 통합 페이지에서 다시 시각 대조했다. 이전 독립 검수에서 확인한 주장을 변경하지 않았다.
- 실제 공개 데스크톱 720px에서 Figure 5, 6 및 캡션과 인접 본문, Figure 6 확대 100→150%와 닫기/읽기 위치 복원을 직접 확인. 갱신된 320/350px 밝은/어두운 캡처의 Figure 5, 6 전부 및 720px 다크 이미지, 320px 모바일 확대 캡처를 직접 시각 확인. 등록된 360px 라이트 전체 통합 페이지를 원본 크기에서 연속 분할하여 도입부터 결말, Figure 1–6, 수식 및 각주까지 독립 눈검수했다. 가로 넘침, 글자 깨짐, 간섭, 의도하지 않은 잘림 없음. 현재 브라우저에서 모바일 터치/핀치와 다크 통합 전체 페이지를 별도 재실행하지는 않았다. 해당 동작은 [작업자가 실행한 36개 뷰어 측정](ib/results.json) 및 [갱신한 실측 캡처](ib/README.md)에 근거한다. 실물 단말 검사는 없음.
- 검증 기록: [인라인 18건](ib/inline.json) 오류·경고 0, 최소 글자 26.4/12.83/11.73 CSS px; [수식 79개](ib/math.json); 36개 뷰어 측정에서 이동량 비영(0이 아님). 검수자가 GitHub의 최종 원고와 SVG 6개 원본 바이트로 SHA256을 다시 계산해 [일곱 해시](ib/sha256.txt) 모두 일치 확인. 전체 빌드와 자동 테스트는 작업자/CI 실행 기록을 확인했으며 현 세션에서 다시 실행하지 않았다.
- **판정:** 이번 수정 대상의 본문·수식·Figure·배포 및 증거 기준으로 독립 검수 통과. 추가 원고/Figure/공용 인프라 변경 요청 없음. #18 DONE. #19는 착수 가능한 상태이나 작업자 자동 호출 또는 운영 배포 승인 없음. main 미변경.


## 2026-12-30 독립 재검수 — R3–R5 PASS

- 대상: 구현 `b34fd97fee3efb3aa9e629b156c9a936b232d707`, 검수 기준 dev `d958d03fd7240771ff6a0fcc3d2d7fce749c6ca5`. [DEV #351](https://github.com/zae-park/zae-park.github.io/actions/runs/52750824463) API에서 해당 구현 SHA 및 completed/success 확인. [공개 DEV 글](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/) 직접 접근 성공.
- **R3 PASS.** 실제 공개 페이지에서 range input의 범위 −0.5…0.5, step 0.05 확인. 클릭으로 0, Home으로 −0.5(그래프 끝점 −8), 방향키 8회로 −0.1(상태 1.6), 두 번 더 눌러 0, 초기화로 +0.5(16) 확인. 고정된 좌표축과 관측점, MSE 0이 유지되고 실시간 곡선/수치가 변한다. 명시적인 기본값 그림 확대 → 100%에서 150% → 닫기 → Figure 2/3 확대를 실제 조작했다. 확대 대상은 조작 중인 값이 아닌 정적 기본값 그림이며 링크에서 명확히 알린다.
- **R4 PASS.** Figure 1과 이어지는 f, g(−0.1), g(0.5), 예측 4/1.6/16, 같은 훈련 오차 0, 선형 허용 여부와 계수 제곱합 1/0.74/6.5를 같은 행에서 비교한다. 0.74의 막대 및 최소 표시가 정확하고 전체 함수 공간의 최적해라는 오해를 본문에서 방지한다. 앞의 계산 뒤에 Figure가 배치되어 고립된 개념도가 아니다. 실제 확대와 320/350px 캡처에서 겹침·잘림 없음.
- **R5 PASS.** convolution/CNN 구분, Figure 3의 24/12/3 가중치와 선 연결, Figure 6 영문 라벨, '만점인데, 왜 학습은 계속될까?' 및 정확도와 손실 구분 확인. 수학적 귀납법 비교는 삭제 상태 유지. 도입 → 후보 제한/선호 → 구조의 구체 예제 → 최적화 → 평가 계획의 전개가 자연스럽고 최종 문단은 심화편의 질문으로 연결된다. Figure 4/5 원본 변경 없음, 갱신된 모바일 캡처도 확인.
- **시각 및 실행 근거:** 공개 데스크톱 실제 동작과 Figure 1/2/3 확대 직접 확인. 저장소의 수정된 320/350px 라이트·다크 F1의 기본값/−0.5/−0.1/0/JS-off 대표 실제 캡처, F2의 라이트/다크 320/350px, F3의 320px 다크, F6의 320px 다크/720px 라이트, F4/5의 320px 라이트 및 모바일 통합 페이지를 직접 눈검수했다. 320px에서 축/범례 글자는 작은 편이지만 읽을 수 있고 별도 확대 링크가 있다. [인라인 18건](ib/inline.json), [수식 90개](ib/math.json), [조작 12개 환경](ib/interactive/results.json), [작업자 검수](ib/interactive/README.md), [정적 원본 해시](ib/sha256.txt)와 코드 대조. 모바일 터치/핀치, 다크 실시간 조작, JS 비활성 및 루트 빌드는 현 세션에서 직접 재실행하지 않고 작업자 실행·실제 캡처/코드에 근거했다. 실물 단말 검사는 없다. 전체 테스트 독립 재실행 및 SHA256 재계산은 이번 검수에서 하지 않았다.
- **재사용 구조 PASS (시범 적용 범위).** front matter `interactive_figures` 선택형 registry와 신뢰된 로컬 template/adapter, 정적 SVG 보존 및 준비 성공 후 mount, 별도 zoom 링크; 기존 FigureViewer/core/theme의 변경 없음. 다른 글의 동일 키 재사용 root fixture와 실제 운영 빌드 제외는 작업자 검증 근거. 현재 키는 SVG 경로 및 cubic 전용 수식에 묶여 있으므로 새로운 유형은 전용 템플릿·어댑터 등록과 별도 검증 필요. 이를 범용 데이터 차트 DSL 완성으로 부르지 않는다.
- **공통 스킬 개정 제안** (이 검수 커밋은 스킬 자체를 변경하지 않음): design-figure에 독자의 조작 목적·불변량·축·범위·초기값·정적 대체/확대 대상 명시; create-figures에 글별 opt-in·신뢰된 어댑터와 JS 실패 시 정적 내용 보존; review-post에 경계/일치점·수치/실제 곡선·키보드/터치/초기화·두 테마/폭·JS-off·기존 확대 회귀·dev/root 및 초안 격리를 구분 검증. 정적 그림보다 명확하게 이해되는 경우에만 선택한다. 현재 승인된 포스트와 공통 엔진의 일괄 재생성/개편은 불필요하다.
- **판정: PASS / DONE.** 운영 배포 가능한 수정 상태이나 owner 승인 전 main·운영은 변경하지 않는다. #19 착수 조건 충족, 큐 유지, 별도 worker 자동 실행 없음.


## Owner visual follow-up — acceptance reopened

The prior review verified behavior, data and legibility but did not sufficiently evaluate typographic scale, technical naming or unnecessary legend. The owner identified Figure 2 oversized typography and Figure 3 mixed technical terminology and redundant convolution legend. Generator inspection confirms a shared 22/24-unit text helper and middle-dot punctuation in Figures 2, 4 and 6. Register [R6–R8](../tasks/inductive-bias-introduction-visual-polish.md) and reassess all six visuals and the complete article. READY; no production promotion. The old interaction and numerical-test results remain historical evidence, not visual approval of the next revision.

## 2026-12-31 독립 재검수 — R6–R8 및 후속 수정
- 대상 DEV `21350ef054cb0401e852c9a63ee3eebc9f057c12`, 구현 `e52de497f6c328c907f738740fe3720ab3f39e27`, [DEV #355 success](https://github.com/zae-park/zae-park.github.io/actions/runs/52795021954). [공개 원고](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/), [전후 비교](ib/compare/README.md).
- 판정: **FAIL — R9 한정 보완 후 재검수**. 본문과 F1/2/3/5/6은 수용 가능. 공용 테마, 엔진, 확대 UX, 다른 포스트 수정 불필요.
- 직접 검수 범위: 6개 Figure의 720px 및 320px dark 전후 렌더, 공개 DEV의 전체 원고 및 F1 슬라이더, F2/3/4/5 실제 확대. 작업자의 36개 너비/테마 렌더 및 12개 상호작용 조건, 코어 테스트 보고는 제출 증거로 구분한다. 독립적으로 로컬 전체 테스트를 재실행하거나 공개 모바일/JS-off 상호작용을 모두 재연하지는 않았다.

| Figure | 판정 | 근거 |
|---|---|---|
| 1 | PASS | 필요한 범례와 동일 관측값/오차 유지. 공개 슬라이더 -0.5, -0.1, 0, 0.5에서 외삽값 -8, 1.6, 4, 16 및 MSE 0, reset 확인. |
| 2 | PASS | 실제 후보 곡선, 예측, 선형 제한, L2 비교가 같은 행에서 연결된다. 과대 글자 개선; 계산된 표시 크기 desktop 약 19.13–20.33px, mobile 350/320에서 약 12.74/11.64px(작업자 CSS-aware 측정). raw attribute scan과 구분. 공개 확대 100→150 확인. |
| 3 | PASS, WARN | Fully connected (MLP), input, output, weight 용어 및 범례 제거 적절. 독립 weight 24/12/3과 연결 24/12/12의 차이가 읽힌다. 모바일 제목 350/320에서 약 11.08/10.13px 경고, 확대 판독 가능. |
| 4 | FAIL | 구조와 동일 신호 이동에 따른 segmentation/classification 대비는 개선. 다만 공개 확대에서 30/90 숫자 하단을 초록 음영 박스 상단 외곽선이 가로지른다. 생성 코드의 rectangle y=64, label baseline y=68 확인. 실제 glyph와 stroke의 간격 확보 필요. |
| 5 | PASS | 같은 스케일에서 가능한 결정 경계와 margin 1/0.89 차이를 직접 확인할 수 있다. 불필요 축 눈금 제거 수용. |
| 6 | PASS, WARN | 모델 명칭 F3과 일치, ID/OOD 구분 및 고정 모델/weight 의미 명확. 모바일 작은 제목 약 11.2px 경고, 확대 판독 가능. |

본문은 예시부터 모델 구조, 제한과 선호, 일반화 평가로 자연스럽게 이어진다. Figure 6의 ID/OOD 범위(20–49, 80–109)와 120회 학습/240회 평가 설명은 실험 계획이며 결과를 임의로 주장하지 않는다. 갑작스러운 종료나 전체 재작성 필요 없음. 본문, 6개 SVG와 generator, interactive 구현에 편집용 U+00B7 없음. 공통 테마의 메타데이터 구분자는 기존 범위 외로 유지.
공통 visual-style과 design/create/review skill에 실제 glyph 대 stroke/plot/panel/mask 간섭 검수 및 CSS-aware responsive font 확인을 추가했다. [R9](../tasks/inductive-bias-introduction-visual-polish.md#r9--figure-4-numeric-annotation-clearance-independent-follow-up)만 재작업 등록, #19 대기 및 main 변경 금지.

## 2026-12-31 R9 독립 재검수
- 구현 `865baf8ece3686c0ac36a2c4257ec5c607d4108b`, 인계 `f9cac73a2b0d9090753887051b9f9bb30ee903eb`. [R9 자료](ib/r9/README.md) 직접 확인: 720px light 및 320px dark 전후 렌더, 모바일 30/90 확대 캡처에서 숫자와 테두리가 분리됐다. 제출된 여백 측정은 inline desktop 11px, mobile 4px, zoom 18–41px. generator 변경은 label baseline 68→65, highlight top 64→75, bottom 212 유지. 본문 및 나머지 다섯 SVG 변경 없음. F3/F6 작은 모바일 글자 경고 유지. 시각 수정 PASS, 기존 본문 및 F1/2/3/5/6 수용 유지.
- 공개 DEV를 새로고침하고 F4 확대를 직접 확인했으나 여전히 숫자가 외곽선과 겹치는 이전 자산이다. [#357](https://github.com/zae-park/zae-park.github.io/actions/runs/52798045898) 상태 pending, 배포 완료 미확인. 따라서 전체 인계 REVIEW 유지, 공개 최신 자산과 CI 성공 확인 전 DONE/main 금지. 작업자 로컬 테스트 24/36/12조건은 보고 근거이며 독립 재실행 아님. 모바일은 제출 캡처 기준.
- 공통 Figure 제작 가이드와 design/create/review Skill에 유형별 제작 방법, 재현 가능한 개별 설계 메모 및 검증 기준을 추가했다. 기존 엔진/테마/원고/그림 수정 없음.


## 2026-12-31 R9 공개 DEV 재확인
- [DEV #357](https://github.com/zae-park/zae-park.github.io/actions/runs/52798045898) build/deploy success 직접 확인. [공개 개론](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/)에서 Figure 4 확대를 직접 열어 30/90 숫자와 초록 표시의 상단 외곽선이 분리된 최신 자산 확인. #19 본문에서 개론 링크 정상 진입, 개론 6개 이미지 로드 확인. 기존 R9 로컬 독립 수용 근거와 결합해 남은 공개 배포 조건 충족: **PASS/DONE**. 추가 운영 승인 아님. 기존 모바일 경고와 이전 검수 범위 제한 유지. #19 독립 검수는 별도.


## 2026-12-31 최신 검수 Skill로 개론 전체 재평가 (R10)

대상 dev `0b482f45af82b980bd4e01df1bf7809e54bd394e`, 개론 원고와 6 SVG의 blob SHA가 최종 R9 구현 `865baf8ece3686c0ac36a2c4257ec5c607d4108b`와 모두 일치:
- `source/_drafts/inductive-bias-introduction.md`: `3df7f8670fb57b5de86e0323b8d8681228312741`
- `source/diagrams/inductive-bias/fit.svg`: `532356f70a51b63241ab20a027974e125e09a3fa`
- `source/diagrams/inductive-bias/space.svg`: `16e857c554b60d6b480a956c8e83684a611c532a`
- `source/diagrams/inductive-bias/weights.svg`: `3e63b24480e8f31d1ecb49b54f3e5cd2fa542554`
- `source/diagrams/inductive-bias/shift.svg`: `b54cae503edc9977df9f6f40f2beb32f3f8b5751`
- `source/diagrams/inductive-bias/margin.svg`: `352d678c25e6576e9c76f85342e5dfac0208d269`
- `source/diagrams/inductive-bias/plan.svg`: `5d9802f313eaae4800e6fed5479188602028b7f7`

[공개 DEV](https://zae-park.github.io/dev/2026/12/30/inductive-bias-introduction/)에서 전체 본문, 6개 실제 그림 로드, 수식/강조/캡션, 데스크톱 가로 넘침 없음 직접 확인. F1 slider Home(-0.5, -8) → Right 8회(-0.1, 1.6) → 초기화(0.5, 16), MSE 0 확인. F2–6 확대와 닫은 뒤 인라인 본문 직접 눈검수. [320px dark 통합 Figure 캡처](ib/README.md)의 6개 인라인 이미지를 다시 서로 대조. 작은 글씨 F3(10.07px), F6(11.13px) 기존 경고는 확대 전제로 수용; F2 약 11.66px. 기존 R9의 30/90 label gap 재확인. 전체 재빌드, 모바일 실기기/터치 및 모든 테마/너비 조합을 새로 재실행하지 않음.

| Figure | 결정 | 인접 본문 및 실제 그림 검수 |
|---|---|---|
| 1 | RETAIN | 세 관측점 모두 오차 0, 미관측 외삽 변화. 축, 데이터, 조작과 본문 값 일치. 필수 범례만 유지. |
| 2 | RETAIN | 같은 함수족에서 restriction과 preference를 분리. 4/1.6/16, 1/0.74/6.5, 선형 허용 여부. 막대와 행별 미니 곡선이 실제 선택을 설명. 본문이 세 후보 한정임을 명시. |
| 3 | RETAIN | 6→4, 24/12/12 연결 및 24/12/3 독립 가중치. 겹침은 실제로 의도된 교차이며 점이 없는 곳은 join이 아님. 불필요 범례 없음. |
| 4 | RETAIN | 30→90의 같은 파형, 마스크 중심과 분류 결과를 정렬. 숫자와 음영 테두리 간섭 없음. 본문이 경계/stride 한계를 설명. |
| 5 | RETAIN | 동일 축척에서 6개 학습점과 무레이블 새 입력 (0.2,1), 수선 마진 1/0.89 및 판정의 차이. 좌표 방향은 캡션에서 설명하면 충분. GD 실제 궤적으로 오인시키지 않음. |
| 6 | RETAIN | F3의 모델을 재사용한 계획, 학습/독립 ID 20–49 및 OOD 80–109, 학습 가중치 고정 후 분기. 측정 결과 아닌 실험 계획, 시드와 120/240 조건 본문 일치. |

본문 서사는 세 점 → 가설 제한/선호 → 파형과 연결 → task별 변환 → 암묵적 편향 → 검증 계획으로 충분하며 마지막의 부적합한 불변성 반례가 도입 문제를 회수한다. 개론의 6개 그림은 모두 설명해야 할 질문에 답하므로 다른 Figure 재생성/추가 불필요. 심화 1/2의 4개 원천과 5개 구조적 가정은 개론의 구조 예를 확장하므로 반복 삽입하지 않는다.

다만 개론에서 편향의 적용 지점과 작동 방식의 구분 및 심화편 연결이 암시적이고, convolution 표기 관례가 후속편과 다르다. 경사 설명에서는 점별 계수와 벡터 크기를 구분하면 더 정확하다. Figure PASS 유지, 본문에 한정한 [R10 편집 보완](../tasks/inductive-bias-introduction-r10.md) 요청. #19 DONE 보존, 심화 2/2 새 등록 또는 선행 착수 없음. 운영 승인 없음.


## R10 최종 독립 재검수 — PASS (2026-12-31)

- 검수 기준 dev `f04df4c7b0a87b0105fee358369c7037e326ef75`, 구현 `3a5f878`, [DEV CI #363](https://github.com/zae-park/zae-park.github.io/actions/runs/52869175610) build/deploy 성공.
- 본문: restriction/preference와 발생 지점의 구분, 구조에서 최적화로의 연결, 사전학습 예시, convolution 표기, gradient 성분과 벡터 구분, Figure 5 축 설명, 심화편 연결 모두 반영 확인. 기존 Figure 1–6 승인 자산 유지.
- 공개 DEV를 직접 열어 본문, 이미지 6개 로딩, 가로 넘침 없음, slider 변경 및 reset을 확인했다. 실제 링크를 통해 심화 1/2 페이지로 이동하고 개론으로 복귀했으며 심화 이미지 8개도 로딩 확인했다. 모바일 렌더 증거와 운영 경로 후보는 작업자 검수 자료를 참조한다. 이 세션에서 별도 로컬 빌드는 실행하지 않았다.
- 판정: R10 PASS. #19 기존 R2 PASS 유지. 사용자의 조건부 운영 배포 요청에 따라 두 원고만 게시 대상으로 승격한다. 심화 2/2는 범위 밖이다.
