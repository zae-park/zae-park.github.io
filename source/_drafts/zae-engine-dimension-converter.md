---
title: "zae-engine: 1D·2D·3D 신경망의 연산 모듈 재사용"
date: 2026-12-21 12:01:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 2
mathjax: true
summary: "시계열용 모듈을 이미지나 볼륨 모델에 재사용하기 위해 PyTorch의 차원별 연산 클래스를 교체하는 DimConverter의 설계를 설명한다."
---

시계열 신호와 이미지에서 convolution이나 pooling은 비슷한 역할을 하지만 PyTorch에서는 서로 다른 클래스로 구현된다. 독립 모듈을 차원마다 다시 작성하는 대신 내부 연산을 교체할 수 있다면 연구용 구조를 재사용하기 쉬워진다.

## 모듈의 구조를 유지하면서 연산 차원만 바꾸기

앞선 글에서 SE 모듈을 ResNet에 삽입했다. 그런데 SE는 처음부터 이미지 전용으로 작성할 필요가 없다. 시계열 feature에서도 시간축을 평균해 채널별 가중치를 구할 수 있고, 이미지에서는 높이와 너비를 평균하면 된다. 두 구현에서 달라지는 것은 pooling과 convolution의 클래스이지 채널 가중치를 계산하고 입력에 곱하는 전체 순서는 아니다.

차원별로 SE1d, SE2d, SE3d를 각각 구현하면 reduction이나 활성화 함수를 변경할 때 세 구현을 함께 수정해야 한다. 반대로 forward에서 입력 차원을 매번 검사하는 방식은 각 모듈에 분기와 초기화 규칙을 추가한다. DimConverter는 모델을 구성하는 시점에 필요한 연산 클래스를 교체하는 방식을 택했다. 따라서 실행 시에는 일반적인 PyTorch 모듈이 사용된다.

이 설계에서 재사용의 단위는 학습된 가중치가 아니라 모듈의 구성과 forward의 공통 연산이다. 어떤 속성을 새 클래스에 전달하고 어떤 속성을 새로 초기화할지 구분해야 한다.

### 차원에 따라 달라지는 연산의 의미

1D convolution은 시간축의 이웃을, 2D convolution은 높이와 너비의 이웃을, 3D convolution은 깊이까지 포함한 이웃을 합산한다. PyTorch의 convolution은 엄밀히는 cross-correlation이다. 1D에서 입력 채널을 c, 출력 채널을 o, 위치를 t라 하면 다음과 같다.

$y_{o,t}=b_o+\sum_c\sum_{i=0}^{k-1}W_{o,c,i}x_{c,t+i}$

2D에서는 공간 인덱스가 하나 더 생긴다.

$y_{o,h,w}=b_o+\sum_c\sum_i\sum_j W_{o,c,i,j}x_{c,h+i,w+j}$

stride 1, padding 0, 단일 채널의 합성 입력에서 모든 kernel 값이 1이라면 길이 3의 구간 [1,2,3]은 6을 출력한다. 같은 크기의 2D kernel이 1부터 9까지의 3×3 영역을 만나면 45를 출력한다. 구조적으로 같은 종류의 연산이라도 합산 범위와 출력값이 달라진다. 이것이 클래스 교체와 학습된 연산의 동등성을 구별해야 하는 이유다.

![Numerical cross-correlation example](/diagrams/zae-engine/correlation.svg)

**Figure 1.** — 4×4 합성 입력에 모든 원소가 1인 3×3 kernel을 적용한 실제 CPU 출력. 왼쪽 위 출력은 54이며, kernel을 한 칸 이동하면 다음 출력이 계산된다.

이 예에서는 padding이 없으므로 kernel이 입력 내부에 완전히 들어가는 위치만 계산한다. 따라서 각 공간 축에서 4−3+1=2개의 출력이 생성된다. 차원 변환은 이러한 공간 연산의 축을 늘리거나 줄이는 것이며, 기존 학습 결과를 보존하는 연산은 아니다.

## 기존 모듈을 복제하고 필요한 Layer만 교체하기

DimConverter는 모델의 named_modules를 순회하며 변환 후보의 경로를 수집한다. 실제 교체는 correction_map에 등록된 타입에 한정된다.[^1]

| 연산 | 1D | 2D | 3D |
|---|---|---|---|
| Convolution | Conv1d | Conv2d | Conv3d |
| Max pooling | MaxPool1d | MaxPool2d | MaxPool3d |
| Batch normalization | BatchNorm1d | BatchNorm2d | BatchNorm3d |

축소할 때는 매핑을 뒤집는다. 변환 방향은 pattern의 좌우 문자열 비교로 결정하며 한 번의 매핑을 적용한다. 따라서 1d -> 3d라는 문자열만으로 두 단계 변환이 보장되지 않는다.

```python
source = nn.Sequential(nn.Conv1d(4, 8, 3, padding=1), nn.ReLU())
target = DimConverter(source).convert("1d -> 2d")
```

이 예시에서 변환기의 입력은 모델 객체와 변환 방향이다. 출력은 원본과 독립된 모델 객체다. 변환 과정은 세 가지 문제를 해결해야 한다.

첫째, 어떤 객체를 교체할지 결정한다. named_modules에서 얻은 경로 0은 Sequential의 첫 번째 layer를 가리킨다. ReLU는 차원별 교체 대상이 아니므로 남겨 둔다. 둘째, Conv1d의 __constants__에서 입력 및 출력 채널, kernel, stride, padding 등의 생성 설정을 읽고 새 클래스의 생성자 annotation에 포함된 인자를 선별한다. 셋째, 공간 tuple을 새 차원에 맞게 조정하고 Conv2d를 생성하여 deepcopy한 모델의 경로 0에 등록한다.

이렇게 하면 변환 전후 모두 Sequential 안에서 convolution 다음에 ReLU가 실행된다. 원본은 [N,4,L]을 입력받고, 변환 모델은 [N,4,H,W]를 입력받는다. 예를 들어 [2,4,56,56] 입력에 kernel 3, padding 1, stride 1을 적용한 변환 모델의 출력은 [2,8,56,56]이다. 이 shape과 가중치 수는 고정된 소스 버전의 CPU 실행으로 확인했다.

![Dimension conversion example](/diagrams/zae-engine/dimension.svg)

**Figure 2.** — Conv1d에서 Conv2d로 변환할 때의 kernel 영역과 가중치 수 비교. 입력 및 출력 채널은 4와 8로 유지되며 bias를 제외한 가중치는 새로 초기화된다.

### 중첩된 모듈에서 바뀌는 위치

SE1d처럼 여러 연산을 가진 모듈에서는 변환할 대상이 하나가 아니다. `named_modules()`는 이름과 객체를 함께 반환하므로 pool, fc, fc2를 이름으로 찾을 수 있다. ReLU와 Sigmoid는 차원별 클래스가 필요하지 않아 그대로 남는다. 새 모듈을 삽입할 때는 점으로 구분된 이름을 따라 부모 모듈까지 이동하고 마지막 이름에 새 객체를 등록한다.

| 모듈 이름 | 변환 전 | 변환 후 |
|---|---|---|
| pool | AdaptiveAvgPool1d(1) | AdaptiveAvgPool2d(1) |
| fc | Conv1d(64,8,1) | Conv2d(64,8,1) |
| relu | ReLU | ReLU |
| fc2 | Conv1d(8,64,1) | Conv2d(8,64,1) |
| sigmoid | Sigmoid | Sigmoid |

이때 1D 입력 [2,64,128]은 pooling 후 [2,64,1], fc 후 [2,8,1], fc2 후 [2,64,1]이 된다. 2D 입력 [2,64,56,56]에서는 각각 [2,64,1,1], [2,8,1,1], [2,64,1,1]이다. 두 경우 모두 원래 입력에 채널별 가중치를 broadcasting하여 곱하는 forward 코드를 그대로 사용할 수 있다. 이처럼 차원별 클래스만 바꾸면 되는 연산과 공통으로 사용할 수 있는 연산을 분리하는 것이 중요하다.

## 변환 과정에서 유지되는 설정과 새로 결정되는 값

확장 시 tuple의 첫 값을 새 차원 수만큼 반복하고 축소 시 마지막 값을 제거한다. 예를 들어 (3, 5)를 3D로 확장하면 (3, 3, 3)이 된다. 비등방 kernel의 의미를 보존하는 규칙은 아니다.

입력 채널 4, 출력 채널 8, groups 1인 convolution의 weight shape은 1D에서 [8,4,3], 2D에서 [8,4,3,3]이다. bias를 제외한 파라미터 수도 96개에서 288개로 달라진다. 기존 가중치를 복제하거나 정규화하는 정책 없이는 두 연산을 동일하다고 할 수 없다.

DimConverter는 새 layer를 생성한다. 따라서 변환된 convolution은 새 가중치로 시작하고, 교체하지 않은 모듈은 복사된 상태를 유지한다. 연구자가 1D 신호용 모듈을 2D 이미지용 모델에 삽입해 새로 학습하려는 상황에 적합한 방식이다. 반면 forward에 특정 차원의 reshape나 reduction 축을 직접 지정했다면 해당 코드도 입력 차원에 맞춰 수정해야 한다.

[^1]: [DimConverter](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/converter/dim_converter.py)
