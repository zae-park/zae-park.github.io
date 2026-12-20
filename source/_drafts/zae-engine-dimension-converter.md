---
title: "차원이 다른 딥러닝 연산을 재사용하는 DimConverter"
date: 2026-12-21 12:01:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 2
mathjax: true
summary: "차원이 다른 딥러닝 연산을 재사용하는 DimConverter"
---

시계열 신호와 이미지에서 convolution이나 pooling은 비슷한 역할을 하지만 PyTorch에서는 서로 다른 클래스로 구현된다. 독립 모듈을 차원마다 다시 작성하는 대신 내부 연산을 교체할 수 있다면 연구용 구조를 재사용하기 쉬워진다.

## 차원에 따라 달라지는 연산의 의미

1D convolution은 시간축의 이웃을, 2D convolution은 높이와 너비의 이웃을, 3D convolution은 깊이까지 포함한 이웃을 합산한다. PyTorch의 convolution은 엄밀히는 cross-correlation이다. 1D에서 입력 채널을 c, 출력 채널을 o, 위치를 t라 하면 다음과 같다.

$y_{o,t}=b_o+\sum_c\sum_{i=0}^{k-1}W_{o,c,i}x_{c,t+i}$

2D에서는 공간 인덱스가 하나 더 생긴다.

$y_{o,h,w}=b_o+\sum_c\sum_i\sum_j W_{o,c,i,j}x_{c,h+i,w+j}$

stride 1, padding 0, 단일 채널의 합성 입력에서 모든 kernel 값이 1이라면 길이 3의 구간 [1,2,3]은 6을 출력한다. 같은 크기의 2D kernel이 1부터 9까지의 3×3 영역을 만나면 45를 출력한다. 구조적으로 같은 종류의 연산이라도 합산 범위와 출력값이 달라진다. 이것이 클래스 교체와 학습된 연산의 동등성을 구별해야 하는 이유다.

## 변환 대상의 탐색과 교체

DimConverter는 모델의 named_modules를 순회하며 변환 후보의 경로를 수집한다. 실제 교체는 correction_map에 등록된 타입에 한정된다.[^1]

| 연산 | 1D | 2D | 3D |
|---|---|---|---|
| Convolution | Conv1d | Conv2d | Conv3d |
| Max pooling | MaxPool1d | MaxPool2d | MaxPool3d |
| Batch normalization | BatchNorm1d | BatchNorm2d | BatchNorm3d |

축소할 때는 매핑을 뒤집는다. 변환 방향은 pattern의 좌우 문자열 비교로 결정하며 한 번의 매핑을 적용한다. 따라서 1d -> 3d라는 문자열만으로 두 단계 변환이 보장되지 않는다.

```python
source = nn.Sequential(nn.Conv1d(4, 8, 3, padding=1))
target = DimConverter(source).convert("1d -> 2d")
```

변환기는 원본 모델을 deepcopy하고, 경로 0에 해당하는 Conv1d의 __constants__를 읽는다. 새 클래스 생성자의 annotation에 포함된 인자만 전달해 Conv2d를 생성한 뒤 복제 모델의 동일 경로에 삽입한다.

![Dimension conversion example](/diagrams/zae-engine/dimension.svg)

**Figure 1.** — Conv1d의 구조적 변환 예시. 입력 채널과 출력 채널은 유지하고 kernel과 padding의 차원을 확장한다.

## 공간 파라미터와 가중치의 차이

확장 시 tuple의 첫 값을 새 차원 수만큼 반복하고 축소 시 마지막 값을 제거한다. 예를 들어 (3, 5)를 3D로 확장하면 (3, 3, 3)이 된다. 비등방 kernel의 의미를 보존하는 규칙은 아니다.

입력 채널 4, 출력 채널 8, groups 1인 convolution의 weight shape은 1D에서 [8,4,3], 2D에서 [8,4,3,3]이다. bias를 제외한 파라미터 수도 96개에서 288개로 달라진다. 기존 가중치를 복제하거나 정규화하는 정책 없이는 두 연산을 동일하다고 할 수 없다.

현재 구현은 새 layer를 생성하며 weight correction과 state_dict 적용은 TODO다. 변환하지 않은 모듈은 deepcopy로 유지되지만 새 layer의 가중치는 이전 학습 결과를 보존하지 않는다. forward에서 직접 수행하는 reshape이나 차원별 reduction 역시 자동으로 바뀌지 않는다. 따라서 이 도구는 구조적 재사용을 위한 것이며 학습된 모델의 의미 보존이나 ONNX/TFLite export를 보장하지 않는다.

[^1]: [DimConverter](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/converter/dim_converter.py)
