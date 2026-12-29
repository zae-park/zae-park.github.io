# Trainer와 Add-ons 시범 설계

[후속 설계와 세 버전 비교](semantic/README.md) · 현재 compare.mjs는 기존 두 버전을 고정해 새 결과와 나란히 출력한다.

기준 [da9df11](https://github.com/zae-park/zae-park.github.io/tree/da9df11). [원고](../../../source/_drafts/zae-engine-trainer-addons.md)의 본문, 캡션과 대체 텍스트를 그대로 사용한다. [B 사전 설계](../../../experiments/figure-lab/plan-B.mjs)와 [A·B 검수](../../../experiments/figure-lab/reviews.mjs)를 대조했다. 480 단위에서 19 단위 보통체와 굵은 글씨를 기본으로 삼는다. 720px와 320px에서 같은 폭으로 비교한다.

## Figure 1 · 두 루프에서 함께 바뀌는 줄

- 질문 — 분류와 복원 중 하나를 실행할 때 호출 수가 달라도 어떻게 한 번만 갱신하는가. 원고 Classify와 Restore의 train_step, [Trainer.run_batch](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/_trainer.py)를 근거로 한다.
- 표현 — B7의 두 열에서 같은 높이에 예측과 목적식을 둔다. 녹색 영역 안에서 분류는 f(x) 한 번, 복원은 f(a)와 f(b) 두 번이다. fit은 첫 예측과 정답, agree는 두 예측을 쓴다. 주황색 loss만 역전파하며 복원 로그에는 fit과 agree도 남는다.
- 연결 — 공통 준비 → 선택한 한 열 → 반환 경계 → 공통 실행 순으로 읽는다. 두 task를 합산하는 선은 그리지 않는다. A7처럼 아래쪽 backward → step → logging을 같은 중심축에서 오른쪽으로 연결한다. B7 초안처럼 step으로 바로 들어가는지 확인한다.
- 구현 — alignBoxes로 열과 실행 단계를 맞추고 Scene의 중앙 포트를 사용한다. 목적식은 데이터 의존성을 직접 읽도록 예측 기호를 재사용한다. 텐서 크기나 분포를 비교하는 문제가 아니므로 텐서와 차트는 쓰지 않는다.

## Figure 2 · 기록과 저장을 서로 다른 메서드에 붙이기

- 질문 — 마지막에 붙인 기능이 왜 모든 메서드를 먼저 실행하지 않는가. 위 소스의 add_on과 [저장](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/state_manager.py), [로거](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/web_logger.py)의 apply 및 super 호출을 기준으로 한다.
- 표현 — B5의 상속과 순번 분리, B6의 대응 행을 결합한다. Restore에서 위로 저장, 로깅을 적용한다. 생성된 클래스와 기능 이름을 같은 칸에 둔다. 왼쪽은 자식에서 직계 부모로 내려가며 오른쪽 두 열은 각각 실제 메서드 진입만 번호로 표시한다.
- 연결 — WandBLogger → TrainerWithStateManager → Restore → Trainer의 상속 세 간선. logging은 첫 행에서 마지막 행, check_better는 둘째 행에서 마지막 행으로 super를 따라간다. 두 메서드의 목적지는 별개다. 빈 행에 호출 번호나 합류점을 만들지 않는다. 저장·전송 시점은 메서드 진입 순서와 다르다.
- 구현 — alignBoxes의 column 배치로 동일 폭 클래스 중심을 정하고 Scene으로 세로 포트를 잇는다. A5의 자동 DAG는 직계 부모가 하나인 구조에서 가로 공간을 차지하므로 생략한다. 녹색은 생성된 클래스, 주황은 첫 진입, 파랑은 기본 구현이다.

## 동일 폭의 전후 비교

왼쪽은 기준 커밋, 오른쪽은 이번 시범안이다. 같은 폭에서 원본 비율을 보존했다. 높이 차이는 추가된 정보가 차지하는 실제 공간이다.

|대상|데스크톱|모바일|
|---|---|---|
|Trainer|[720px](trainer-720.png)|[320px](trainer-320.png)|
|Add-ons|[720px](addons-720.png)|[320px](addons-320.png)|

![Trainer 전후](trainer-320.png)
![Add-ons 전후](addons-320.png)

## 작성자 검수

- Trainer — 기존의 반환 사전에서 갱신으로 향하는 두 화살표는 두 실험의 동시 실행이나 모든 키의 역전파로 읽힐 수 있었다. 새 그림은 한 열을 선택하도록 표시했다. 첫 렌더에서는 예측과 출력의 관계와 기록 키가 약해 세로 화살표 세 개와 하단 로그를 추가했다. 각 화살표는 모델 호출 하단 중앙에서 나와 출력 글자 위에서 끝난다. 아래 두 연결은 한 중심축에서 backward, opt.step, logging 순서로 각각 도착한다. 가독성을 위해 선택적 gradient clipping과 scheduler는 본문에 남겼다.
- Add-ons — 기존에는 apply 순번과 메서드 번호가 가까웠고 긴 클래스명이 줄바꿈됐다. 새 그림은 조합 순서를 상단에 두고 각 apply와 생성 클래스명을 한 행에서 굵기로 구분한다. 첫 렌더의 기능 이름을 실제 apply 이름으로 교체했다. 직계 부모 세 연결과 두 super 경로는 서로 다른 축을 쓴다. logging은 중간 두 행, check_better는 Restore를 지나친다. 두 2번이 같은 Trainer 행에 정렬되고 각자 다른 포트에 도착한다. 번호는 외부 전송이나 파일 쓰기의 시간 순서를 나타내지 않는다.
- Chromium에서 전후 비교와 본문 화면을 확인했다. 두 SVG의 열·행과 중앙 포트가 맞고 화살촉이 본문이나 다른 선을 가리지 않는다. 1440/390/360px 화면에서 실제 이미지 폭 720/350/320px, 최소 글자 크기 28.5/13.85/12.67px이다. 긴 클래스명과 복원 식은 320px에서도 한 줄에 들어간다. 한계는 기존보다 세로 공간을 많이 쓰고 다른 환경의 대체 글꼴에 따라 폭이 달라질 수 있다는 점이다.
- 고정 소스 f79eb3c6721cd78b454d74b5ee738dfe43780553의 실제 패키지로 원고의 Python 블록을 실행했다. 분류 0.693147, 복원 fit/agree/loss 1/4/2, 갱신 뒤 0.6과 검증 0.36, MRO 앞 네 클래스 및 개선/동점 True/False와 세 저장 파일을 확인했다. 외부 로깅 전송은 실행하지 않았다.
- 공통 테스트 24/24, 고정 소스 런타임 대조, 전체 SVG 재생성 일치, 기하 검사, 미리보기 빌드, 사이트 검사와 통합 그림 검사 통과. 공용 엔진, 나머지 그림, 원고, Playground는 변경하지 않았다. 프로젝트 생성기만 두 그림에 맞게 수정했다.

## 재현

저장소 루트에서 기존 Figure 개발 환경과 기준 커밋이 있는 체크아웃을 사용한다. 아래 /tmp/engine은 위 SHA의 zae-engine 저장소다. compare.mjs는 중앙 포트와 끝점 중복을 검사하고 비교 PNG를 다시 만든다. 자동 검사는 직접 검수의 보조 자료다.

~~~sh
export CHROMIUM_PATH=/usr/bin/chromium
node --test tools/figures/core.test.mjs
python tools/figures/runtime-check.py /tmp/engine
node tools/figures/runtime-compare.mjs
node tools/figures/engine.mjs
node tools/figures/verify-generated.mjs
node tools/figures/validate.mjs
npm run build:preview
BLOG_PREVIEW=1 npm run check
node tools/figures/article-review.mjs
node tools/figures/manifest.mjs
node docs/figure-design/trainer/compare.mjs
~~~

### SHA-256

~~~
00d643692f2cdeb6e85db2a791c472fee75d2305fb60414d6ef4ec5fcaa5cf18  source/_drafts/zae-engine-trainer-addons.md
7c4b18cb4b379c8d4acda288cf9ff9ff91db4d60e316e7c2fa2b854a0dca3fe2  source/diagrams/zae-engine/trainer.svg
645fbda2f26f2391a327e65e3a1c9c637cb090852d031600d6345f165cc82443  source/diagrams/zae-engine/addons.svg
~~~
