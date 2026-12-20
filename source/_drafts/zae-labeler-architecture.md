---
title: "AI 연구를 위한 범용 데이터 라벨링 도구의 설계"
date: 2026-12-20 12:01:00
tags: [zae-labeler, Data Annotation, AI Research]
categories: AI Research
project: zae-labeler
series: Dataset Annotation
series_order: 1
mathjax: true
summary: 데이터와 라벨의 분리, 로컬 원본을 활용하는 저장 구조.
---

AI 연구를 진행하다 보면 데이터와 학습 목적에 따라 필요한 라벨의 형태가 달라진다. 새로운 프로젝트마다 뷰어와 라벨링 기능을 구현하는 시간은 연구 자체에 집중할 시간을 줄인다. 여러 PoC에서 반복해서 사용할 수 있는 도구를 만들고 싶었다.

처음부터 모든 데이터 유형을 위한 추상화를 설계하기보다는 필요한 기능을 구현하고 공통점을 찾아 분리하는 방식으로 zae-labeler를 발전시켰다.

## 1. 같은 데이터, 다른 정답

고양이 사진 한 장을 생각해보자. 분류 모델에는 고양이라는 클래스가 필요하지만 검출 모델에는 위치가, 분할 모델에는 영역이 필요하다. 원본을 읽는 작업은 같지만 편집과 저장 방식은 달라진다.

![같은 이미지의 분류와 검출 및 분할 예시](/diagrams/zae-labeler/representations.svg)

**[Figure 1] 학습 목적에 따른 라벨 표현** — 동일한 원본에 서로 다른 정답 표현을 적용하는 설명용 예시.

Label Studio는 XML 설정으로 데이터와 라벨링 인터페이스를 조합한다.[^1] zae-labeler는 프로젝트의 라벨링 모드와 공통 데이터 표현을 분리하는 방향으로 구현했다. 전자는 작업별 인터페이스 구성에 유연하고, 후자는 미리 구현한 편집기를 반복 사용하는 흐름에 적합하다.

UnifiedData는 파싱된 데이터를 담는 공통 표현이다. 파일 읽기와 파싱을 분리하면 웹과 네이티브에서 원본을 읽는 방법이 달라도 이후 처리 흐름을 공유할 수 있다. 라벨은 모드별 표현과 내보내기 형식을 갖는다. 모든 라벨을 같은 좌표 형식으로 강제하지 않는 이유다.[^2]

### 교차 분류: 개별 데이터가 아니라 관계를 라벨링하기

일반 분류는 항목 하나에 클래스 $y_i$를 부여하지만 교차 분류는 두 항목에 관계 $r_{ij}$를 부여한다. 예를 들어 이미지 A와 B가 동일 객체인지 판단하는 작업이다. 실제 generateCrossPairs는 입력 순서에서 i < j인 쌍만 생성하며 초기 relation은 빈 문자열이다.

$P=\{(i,j)\mid 1\le i<j\le n\},\qquad |P|=\frac{n(n-1)}{2}$

![네 항목에서 생성하는 여섯 관계 쌍](/diagrams/zae-labeler/cross-pairs.svg)

**[Figure 2] 교차 분류의 작업 단위** — 네 항목에서 여섯 쌍을 생성한다. 관계 값은 사람이 지정한다. 역방향 쌍과 자기 자신은 별도로 생성하지 않는다.

예를 들어 A와 B는 같은 고양이의 사진, C와 D는 다른 개체의 사진이라고 하자. A–B에는 same, 나머지 쌍에는 different를 입력하는 가상 작업이다. 네 장의 클래스가 모두 Cat이어도 개체 관계는 다를 수 있다. 다중 분류는 한 항목에 여러 속성을 부여하지만 여기서는 두 항목의 관계를 기록한다. same/different는 설명용 관계 값이며 고정된 앱 클래스가 아니다.

100개 항목이면 4,950쌍, 1,000개면 499,500쌍이 된다. 따라서 모든 쌍을 만드는 현재 구현의 시간과 공간은 O(n²)이다. 방향에 따라 관계가 달라지는 작업이나 중복 ID가 포함된 입력은 별도의 정책이 필요하다. [실제 쌍 생성 코드](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/utils/cross_pairing.dart).

## 2. 이미 가진 원본을 다시 업로드해야 할까?

초기 Firebase 저장 방식은 다른 기기에서 자료에 접근할 수 있다는 장점이 있다. 하지만 가령 로컬에 이미지 수천 장이 있고 연구자가 혼자 작업한다면 원본 전체를 복제하는 것이 반드시 필요한 것은 아니다. 이 상황은 설계의 차이를 설명하기 위한 가상 사례다.

공개 변경 이력에서는 원본과 라벨의 저장 분리, IndexedDB, 항목별 저장, 배치 동기화 및 폴더 연결로 발전한 과정을 확인할 수 있다.[^3]

![원본 업로드와 로컬 원본 유지 방식 비교](/diagrams/zae-labeler/storage.svg)

**[Figure 3] 원본과 작업 결과의 분리** — 저장 구조의 개념적 비교. 실제 동기화 범위는 환경과 구현에 따라 달라진다.

Label Studio 역시 서버 측 로컬 저장소와 외부 저장소 연결을 지원한다.[^4] 차이는 로컬 지원 여부 자체가 아니라 서버를 중심으로 작업을 구성할지, 클라이언트의 원본을 중심으로 작업할지에 있다. 후자는 원본 재연결과 브라우저 저장소의 수명, 동기화 충돌을 별도로 고려해야 한다.

### 원본 접근 비용을 계산해 보기

1,000장의 2 MB 이미지라면 원본은 2 GB, 항목당 200 byte 라벨이라면 라벨 본문은 200 KB다. 이는 가정에 따른 산술 비교이지 측정값이 아니다. 마스크에서는 비율이 달라진다. 실제 AdaptiveUnifiedDataLoader는 DataInfo를 순회해 Future.wait로 전체 데이터를 읽거나 loadOne으로 한 항목을 읽는다. 라벨과 검수 상태는 계산하지 않는다. 전체 로딩에는 동시 요청 제한이 보이지 않으므로 대량 데이터에서는 항목별 접근이 중요하다. [구현](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/data/services/adaptive_unified_data_loader.dart).

Label Studio의 XML 설정은 작업 화면 구성의 유연성을 제공하고 zae-labeler의 모드별 편집기는 반복되는 연구 작업을 재사용하는 데 초점을 둔다. 원본 접근 위치, 새 편집기 추가 비용, 작업 설정의 유연성을 같은 시나리오에서 비교해야 한다. 실제 시간 비교는 아직 없다.


## 3. 연구 도구로서의 확장

공통 데이터 로딩과 저장 인터페이스를 분리하면 새로운 편집기를 추가할 때 기존 파일 처리 코드를 반복할 필요가 줄어든다. 다만 좌표계와 내보내기 형식은 각 학습 목적에 맞게 검증해야 한다. 다음 글에서는 공통 구조를 만드는 추상화와 디자인 패턴을 다룬다.

[^1]: [Label Studio 설정 문서](https://labelstud.io/guide/setup.html).
[^2]: [공개 개발 README](https://github.com/zae-park/zae-labeler/blob/HEAD/zae_labeler/README-ko.md), [표현 변경 이력](https://github.com/zae-park/zae-labeler/commit/bb9d53e4).
[^3]: [저장 구조 변경](https://github.com/zae-park/zae-labeler/commit/0a08a346), [후속 변경](https://github.com/zae-park/zae-labeler/commit/d553653f). 실제 전환 당시의 장애나 성능 개선 수치는 확인하지 않았다.
[^4]: [Label Studio 저장소 연결](https://labelstud.io/guide/storage.html).
