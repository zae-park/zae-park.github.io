# 데이터 흐름과 상속 깊이

[첫 시범 설계](../README.md)의 두 그림을 대상으로 한다. 원고의 Figure 1과 Figure 2 캡션을 유지한다. 480 단위에 19 단위 글자, 기존 초록·주황·파랑을 유지한다. 식별자에는 고정폭 글꼴을, 설명에는 기존 산세리프를 쓴다.

## 설계

- Trainer — 두 실험 중 하나를 고른다. 모델을 통과하는 입력과 정답을 구분한다. 흰 둥근 데이터에서 녹색 호출로, 결과 데이터에서 손실 연산으로 내려간다. 분류 label과 복원 clean은 모델을 우회한다. u는 두 오차에 모두 쓰이며 v는 일관성 오차에만 쓰인다. 두 항의 결합은 복원 열 안에서만 일어난다. 주황은 역전파할 loss, 파랑은 공통 실행이다. 각 열은 독립 축을 갖고 공통 실행의 중심선은 가로로 맞춘다.
- Add-ons — Restore부터 저장, 로깅을 붙이는 순서로 오른쪽 위로 올라간다. 들여쓰기와 빈 삼각형은 자식과 직계 부모를 연결한다. apply와 반환 클래스는 서로 다른 굵기로 구분한다. 실제 호출은 오른쪽의 정렬된 두 축에서 채운 화살촉과 진입 번호로 표현한다. 건너뛴 행에는 호출을 표시하지 않는다.
- 기존 Figure, alignBoxes, Scene을 사용한다. 모양에 맞춘 포트와 고정폭 텍스트는 프로젝트 생성기 안에서 처리한다. 공통 엔진은 수정하지 않는다.

## 전후 비교

왼쪽부터 [Before](https://github.com/zae-park/zae-park.github.io/commit/da9df11994e676a501a8dd9ea3ce2b78743bcfbb), [After](https://github.com/zae-park/zae-park.github.io/commit/b54a7413844b042237039f6b64d2ec22ac3d56ba), New 순서다. 동일 표시 폭과 원래 종횡비를 유지했다.

|대상|데스크톱|모바일|
|---|---|---|
|Trainer|[720px씩](trainer-720.png)|[320px씩](trainer-320.png)|
|Add-ons|[720px씩](addons-720.png)|[320px씩](addons-320.png)|

![Trainer 세 버전](trainer-320.png)
![Add-ons 세 버전](addons-320.png)

## 렌더 검토 결과

- 첫 렌더에서 긴 CE와 MSE 식의 좌우 여백이 작고 check_better가 오른쪽 경계에 가까웠다. 19 단위 글자 크기를 유지하며 긴 식과 이름의 가로 폭을 조정했다. 가중합에서 loss로 내려가는 화살촉의 여유 공간도 늘렸다.
- Trainer의 데이터 노드와 호출은 색이 없어도 둥근 끝과 각진 끝으로 구별된다. 정답 경로가 모델 블록을 가로지르지 않는다. u의 공유 지점은 점 하나로 표시했다. fit과 agree의 두 화살표가 서로 다른 위치에서 가중합에 도착한다. 분류와 복원의 loss는 같은 높이에 있지만 서로 합쳐지지 않는다. 원고의 선택적 기울기 제한과 스케줄러는 이전과 같이 생략했다.
- Add-ons는 생성 순서와 상속 깊이를 세로와 가로로 함께 읽을 수 있다. apply로 만든 클래스와 확장 이름을 한 묶음으로 표시했다. 빈 삼각형 세 개가 직계 부모를 가리킨다. logging은 WandBLogger에서, check_better는 TrainerWithStateManager에서 각각 Trainer로 위임한다. 두 열의 수직선은 Restore를 호출하지 않으며 하단 번호는 같은 높이에 있다. 번호는 메서드 진입 순서다.
- Chromium 본문 이미지와 비교 자료를 열어 확인했다. 1440/390/360px 화면에서 표시 폭 720/350/320px, 최소 글자 크기 28.5/13.85/12.67px였다. 320px에서 두 연산 블록의 사이가 좁지만 테두리가 구분되고 잘린 라벨은 없었다. 다른 운영체제의 고정폭 대체 글꼴은 검증하지 않았다. 가로 폭을 유지하는 대신 Trainer가 320px에서 약 348px에서 469px 높이로 길어졌다.
- 공통 테스트 24개, 고정 런타임 대조, SVG 재생성 일치, 기하 검사, 미리보기 빌드, 사이트 검사, 본문 렌더 검사 통과. 기존 런타임 기록을 재사용했다. 실제 모델 학습은 이 그림 검수 범위에 포함하지 않았다.

## 재현

[첫 시범 검수 절차](../README.md)의 명령을 사용한다. 두 기준 커밋이 로컬에 있는 상태에서 저장소 루트의 `node docs/figure-design/trainer/compare.mjs`를 실행하면 이 디렉터리의 세 버전 비교 PNG 네 장이 생성된다. 스크립트는 출발점과 도착점, 분기 수, 독립된 종점과 부모 삼각형 위치를 함께 확인한다. 기존 두 버전 비교 이미지는 그대로 보존한다.

### SHA-256
~~~
00d643692f2cdeb6e85db2a791c472fee75d2305fb60414d6ef4ec5fcaa5cf18  source/_drafts/zae-engine-trainer-addons.md
76c45787b7ab6178b39f21d3ee534f619af069edec4d4995ae5e720db85f8f66  source/diagrams/zae-engine/trainer.svg
66038b7d0684afcf022228b864afe9507744d4594069810c8c68e0fd76a6e221  source/diagrams/zae-engine/addons.svg
~~~
