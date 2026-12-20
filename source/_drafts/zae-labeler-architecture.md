---
title: "데이터 라벨링 숙제를 편하게"
date: 2026-12-20 12:01:00
tags: [zae-labeler, Data Annotation, AI Research]
categories: AI Research
project: zae-labeler
series: Dataset Annotation
series_order: 1
mathjax: true
summary: AI 연구마다 달라지는 데이터와 라벨, 그리고 반복되는 데이터셋 구축 작업.
---

## 연구마다 반복되는 데이터셋 구축

AI 프로젝트를 진행할 때마다 새로운 데이터를 만났다. 이미지의 종류를 분류하는 연구에서는 사진과 클래스가 필요했고, 객체의 위치를 찾는 연구에서는 같은 사진이라도 좌표가 필요하다. 시계열 신호에서는 특정 시점이나 구간을 표시해야 한다. 연구의 목적이 달라지면 데이터의 형태뿐 아니라 정답을 만드는 방법도 달라진다.

문제는 모델을 연구하기 전에 매번 데이터를 확인할 뷰어와 라벨링 기능부터 구현해야 한다는 점이었다. 작은 PoC에서도 이 과정이 반복되면 연구에 집중할 시간이 줄어든다. 데이터를 수정하고 라벨을 다시 만드는 과정에서는 어떤 원본과 어떤 라벨 버전으로 학습했는지, 잘못된 정답을 어떻게 찾아 수정할지도 중요하다. 예를 들어 이미지의 크기를 바꾼 뒤 기존 픽셀 좌표를 그대로 사용하면 정답 위치가 어긋날 수 있다. 검수하지 않은 라벨과 검수한 라벨을 구분하지 않으면 모델의 오류인지 데이터의 오류인지 판단하기 어렵다. 버전과 품질 관리는 이런 연구상의 요구이며, 모든 버전 관리 기능이 현재 앱에 구현되어 있다는 뜻은 아니다.

그래서 다양한 연구에서 반복해서 사용할 수 있는 데이터 뷰어 겸 라벨링 도구를 만들기 시작했다. 모델 학습을 위한 준비 작업뿐 아니라 데이터를 직접 확인하고 작은 실험을 빠르게 진행하는 데에도 사용할 수 있는 도구를 원했다.

## 데이터의 속성을 학습하는 분류

같은 고양이 사진을 두고도 무엇을 학습하려는지에 따라 정답은 달라진다. 아래 그림은 160×160 합성 이미지로 그 차이를 보여준다. 라벨은 핵심 필드만 표시했다.

### 단일 분류와 다중 분류

고양이 사진을 품종별로 분류한다면 한 사진에는 하나의 품종을 선택한다. 반면 사진에 등장하는 물체의 종류를 학습하려면 고양이와 소파를 동시에 선택할 수 있어야 한다. 단일 분류의 클래스 집합을 C라고 하면 정답은 그중 하나이고, 다중 분류는 각 클래스의 존재 여부를 독립적으로 표현한다.

$$
y_{\mathrm{single}}\in C,\qquad
\mathbf y_{\mathrm{multi}}\in\{0,1\}^{|C|}
$$

클래스 순서가 Cat, Dog, Sofa일 때 Cat과 Sofa가 등장하는 사진의 다중 분류 정답은 (1,0,1)이다. 단일 분류에서는 일반적으로 softmax와 categorical cross entropy를, 다중 분류에서는 클래스별 sigmoid와 binary cross entropy를 사용할 수 있다. 이는 모델 학습의 예이지 앱에서 모델을 학습한다는 뜻은 아니다. 실제 라벨 모델은 각각 문자열과 문자열 집합을 저장한다. 같은 클래스를 두 번 선택해도 집합에는 하나만 남는다. 단, 빈 집합은 현재 모델에서 완료된 라벨로 판정되지 않는다. 아무 물체도 없는 음성 샘플과 아직 작업하지 않은 항목을 구별해야 하는 연구에서는 이 점을 고려해야 한다.

![단일 분류: 하나의 클래스](/diagrams/zae-labeler/task-single.svg)

**단일 분류** — 사진 전체에 Cat이라는 정답 하나를 부여한다.

```json
{"label":"Cat"}
{"labels":["Cat","Sofa"]}
```

![다중 분류: 복수 클래스](/diagrams/zae-labeler/task-multi.svg)

**다중 분류** — 같은 사진에 Cat과 Sofa를 함께 기록한다.

이 두 JSON은 실제 내부 payload 계약을 따른 별개의 작업 예시다. 이미지뿐 아니라 시계열 파형 전체를 정상/이상으로 분류하는 경우에도 동일한 클래스 선택 방식이 유용하다. ECG의 개별 박동 위치를 지정하는 작업은 이와 다른 태스크이며 현재 ECG 전용 편집기가 있다는 뜻은 아니다.

## 객체의 위치와 형태를 학습하는 라벨

### 객체 검출 (Bounding Box)

사진 전체에 Cat을 부여하는 것만으로는 고양이가 어디에 있는지 학습할 수 없다. 두 고양이가 있다면 각각의 사각형과 클래스를 지정해야 한다. zae-labeler는 왼쪽 위 좌표와 너비, 높이를 이미지 크기에 대한 비율로 저장한다. 640×480 사진에서 왼쪽 위가 (64,96), 크기가 320×240인 상자는 다음과 같다.

$$
b=(x/W,y/H,w/W,h/H)=(0.1,0.2,0.5,0.5)
$$

![객체 검출: 상자와 상대 좌표](/diagrams/zae-labeler/task-box.svg)

**객체 검출** — 160×160 이미지에서 고양이를 둘러싼 상자를 상대 좌표로 표현한다. 본문의 640×480 예시와는 별개다.

화면을 320×240으로 줄여 표시하면 상자의 왼쪽 위는 (32,48), 크기는 160×120이 된다. 저장한 상대 좌표는 그대로다. 실제 모델의 boxes 목록에는 클래스와 x,y,w,h가 들어간다. 상자를 그리는 작업은 빠르지만 배경이 함께 포함되므로 객체의 정확한 면적이나 윤곽을 학습하려는 경우에는 부족하다.

### 이진 및 다중 클래스 세그멘테이션

고양이의 실제 영역만 필요하다면 사각형 대신 마스크를 만들어야 한다. 이진 마스크는 관심 영역과 나머지를 구분하고, 다중 클래스 마스크는 고양이와 소파처럼 영역별 의미를 구분한다. 이미지의 격자 크기를 G라고 하면 이진 마스크의 개념적 표현은 다음과 같다.

$$
M\in\{0,1\}^{G\times G}
$$

![이진 분할: 관심 영역과 배경](/diagrams/zae-labeler/task-binary.svg)

**이진 분할** — 고양이 영역만 선택하고 나머지는 배경으로 둔다.

다중 클래스에서는 각 셀에 클래스 ID를 부여하는 방식으로 학습용 마스크를 만들 수 있다. 실제 앱의 SegmentationData는 클래스별 Segment를 맵으로 관리하고 각 Segment에 선택한 격자 좌표 집합을 보관한다. 128×128 격자는 16,384칸이며, 256×256에서는 65,536칸이다. 해상도가 두 배가 되면 칸 수는 네 배가 된다. 작은 귀나 꼬리의 윤곽을 더 세밀하게 표시할 수 있지만 작업량과 데이터 크기가 늘어난다. 같은 클래스의 두 고양이는 클래스별 영역에 합쳐질 수 있으므로 개체별 구분이 필요하면 다음의 폴리곤 방식이 적합하다. 브러시와 자동 영역 선택은 세 번째 글에서 다룬다.

![다중 클래스 분할: 클래스별 영역](/diagrams/zae-labeler/task-multimask.svg)

**다중 클래스 분할** — 고양이와 소파의 영역을 서로 다른 클래스로 구분한다.

### 폴리곤 (Polygon)

고양이 두 마리의 영역을 각각 분리해야 한다면 각 개체의 윤곽을 닫힌 다각형으로 표현할 수 있다. 앱은 클래스와 상대 좌표의 꼭짓점 목록을 저장한다. 예를 들어 네 꼭짓점 (0.1,0.2), (0.5,0.2), (0.5,0.6), (0.1,0.6)을 연결하면 전체 이미지의 16%를 차지하는 사각형이 된다. 실제 PolygonShape는 세 점 이상을 요구하며 마지막 점과 첫 점을 연결한다. 마스크와 달리 꼭짓점 수에 따라 저장량이 달라지고 확대 시에도 좌표를 유지하지만 복잡한 털이나 구멍이 있는 영역을 정밀하게 표현하려면 더 많은 점 또는 다른 표현이 필요하다.

![폴리곤: 윤곽 꼭짓점](/diagrams/zae-labeler/task-polygon.svg)

**폴리곤** — 윤곽을 따라 지정한 꼭짓점의 상대 좌표를 기록한다.

### 키포인트 (Keypoint)

고양이의 자세나 얼굴 방향을 학습할 때는 윤곽보다 코, 눈, 귀의 위치가 중요하다. 프로젝트 클래스는 nose, left_eye 등의 점 이름이 되고, 각 개체에는 이름별 좌표가 하나씩 들어간다. 코가 (0.5,0.4)에 있고 왼쪽 눈이 가려졌다면 추정 좌표와 visible=false를 기록할 수 있다. 찍지 않은 점과 가려진 점은 서로 다른 의미다. 모델은 개체별 점 목록을 저장하며 같은 이름의 점을 다시 지정하면 기존 점을 교체한다.

![키포인트: 이름별 좌표](/diagrams/zae-labeler/task-keypoint.svg)

**키포인트** — 눈과 코처럼 의미가 있는 위치를 이름과 좌표로 기록한다.

## 텍스트의 의미를 학습하는 라벨

### 텍스트 구간 (Text Span)

이미지가 아닌 문장에서도 정답의 위치가 필요하다. '서울에서 고양이를 만났다'에서 서울을 LOCATION으로 지정하면 시작 0, 끝 2의 반열린 구간이 된다. 앱은 start, end, class와 확인용 text를 저장한다. 위치는 UTF-16 코드 단위이며 끝 위치는 포함하지 않는다. 이모지처럼 두 코드 단위를 사용하는 문자나 줄바꿈 정규화가 있는 텍스트는 외부 토크나이저의 위치 체계와 맞춰야 한다. 현재 편집 도우미는 겹치는 구간을 새 구간으로 교체하므로 중첩 개체명 연구에는 별도의 표현이 필요하다.

![텍스트 구간: 시작과 끝 위치](/diagrams/zae-labeler/task-text.svg)

**텍스트 구간** — ‘서울’에 LOCATION을 부여하고 시작과 끝 위치를 기록한다.

## 항목의 관계를 학습하는 교차 분류

일반 분류는 항목 하나에 클래스 $y_i$를 부여하지만 교차 분류는 두 항목에 관계 $r_{ij}$를 부여한다. 예를 들어 이미지 A와 B가 동일 객체인지 판단하는 작업이다. 실제 generateCrossPairs는 입력 순서에서 i < j인 쌍만 생성하며 초기 relation은 빈 문자열이다.

$$
P=\{(i,j)\mid 1\le i<j\le n\},\qquad |P|=\frac{n(n-1)}{2}
$$

![네 항목에서 생성하는 여섯 관계 쌍](/diagrams/zae-labeler/cross-pairs.svg)

**교차 분류의 작업 단위** — 네 항목에서 여섯 쌍을 생성한다. 관계 값은 사람이 지정한다. 역방향 쌍과 자기 자신은 별도로 생성하지 않는다.

예를 들어 A와 B는 같은 고양이의 사진, C와 D는 다른 개체의 사진이라고 하자. A–B에는 same, 나머지 쌍에는 different를 입력하는 가상 작업이다. 네 장의 클래스가 모두 Cat이어도 개체 관계는 다를 수 있다. 다중 분류는 한 항목에 여러 속성을 부여하지만 여기서는 두 항목의 관계를 기록한다. same/different는 설명용 관계 값이며 고정된 앱 클래스가 아니다.

예시 라벨은 `pair: [A, B], relation: same`처럼 표현할 수 있다. 이는 관계의 의미를 보여주는 개념적 표현이며 저장 JSON 전체는 아니다.

100개 항목이면 4,950쌍, 1,000개면 499,500쌍이 된다. 따라서 모든 쌍을 만드는 현재 구현의 시간과 공간은 O(n²)이다. 방향에 따라 관계가 달라지는 작업이나 중복 ID가 포함된 입력은 별도의 정책이 필요하다. [실제 쌍 생성 코드](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/utils/cross_pairing.dart).

실제 구현: [지원 모드](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/label_types.dart), [분류](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/classification_label_model.dart), [마스크](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/segmentation_data.dart), [상자](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/bounding_box_label_model.dart), [폴리곤](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/polygon_label_model.dart), [키포인트](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/keypoint_label_model.dart), [텍스트](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/text_span_label_model.dart).
