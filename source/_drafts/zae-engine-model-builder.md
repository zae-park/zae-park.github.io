---
title: "연구 가설에 맞춰 조립하는 딥러닝 모델"
date: 2026-12-21 12:00:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 1
mathjax: true
summary: "연구 가설에 맞춰 조립하는 딥러닝 모델"
---

PyTorch에서 연구한 모델을 다른 실행 환경으로 옮기려면 모델 구조와 연산을 다시 확인해야 한다. zae-engine은 연구 구현을 공통 구조로 정형화하되 연구자가 모델과 학습 방식을 직접 바꿀 수 있도록 시작한 프로젝트다. Lightning의 추상화가 내 연구 방식에는 충분히 유연하지 않다고 판단했다. ONNX와 TFLite 포팅은 개발 동기이며, 여기서 변환 성공을 주장하는 것은 아니다.

연구에서 비교하고 싶은 것은 대개 모델 전체가 아니라 특정 가설이다. 예를 들어 동일한 이미지 분류 문제에서 residual block의 깊이만 바꾸거나 채널 attention을 추가해 비교할 수 있다. 모델마다 별도 클래스를 복사하면 classifier, 초기화, stride까지 함께 달라질 위험이 있다. 공통 골격을 고정하고 변경할 요소를 생성자에 전달하면 비교 조건을 코드 구조에서 드러낼 수 있다. 물론 이것만으로 실험의 통제나 재현성이 보장되지는 않는다.

## 논문 기반 모델을 구성하는 Builder

ResNet의 깊이가 달라질 때마다 stem과 classifier를 다시 작성할 필요는 없다. `CNNBase`는 block의 종류, stage별 반복 횟수, 초기 채널 수를 받아 모델을 구성한다.[^1]

| 모델 | Block | Stage 반복 |
|---|---|---|
| ResNet-18 | BasicBlock | 2, 2, 2, 2 |
| ResNet-34 | BasicBlock | 3, 4, 6, 3 |
| ResNet-50 | Bottleneck | 3, 4, 6, 3 |

같은 반복 횟수라도 block의 expansion에 따라 출력 채널이 달라진다. stage 번호를 0부터 세면 기본 채널은 $64\times2^i$이고 실제 출력은 여기에 expansion을 곱한 값이다.

```python
model = CNNBase(BasicBlock, 3, 10, 64, [2, 2, 2, 2])
```

224×224 RGB 이미지 두 장을 입력하는 합성 예시에서 stem은 stride 2 convolution과 max pooling을 거쳐 공간 크기를 56×56으로 줄인다. 이후 stage의 첫 block이 공간 해상도를 조절하고 마지막에는 adaptive average pooling과 linear layer를 적용한다.

![CNNBase tensor shapes](/diagrams/zae-engine/builder.svg)

**Figure 1.** — BasicBlock을 사용한 10-class 모델의 예상 tensor shape. 실제 forward 실행 결과가 아닌 코드 기반 계산이다.

논문 기반 기본 설정은 출발점이다. 예를 들어 resnet18 함수는 1000개 출력과 지정된 반복 횟수를 사용하지만, Builder를 직접 호출하면 출력 수와 깊이를 바꿀 수 있다. pretrained 경로는 torchvision의 state dict 이름을 stem과 body의 이름으로 매핑하고 strict=True로 로드한다.[^2] 임의 구조로 변경한 모델에 기존 가중치가 그대로 호환되는 것은 아니다. dilation 적용도 현재 코드에서는 TODO다.

## Residual Block의 연산과 채널 계약

Residual 연결은 입력을 그대로 전달하는 경로와 학습된 변환을 더한다. $F(x)$를 convolution과 normalization의 합성, $P(x)$를 identity 또는 projection이라 하면 출력은 $\operatorname{ReLU}(F(x)+P(x))$다. 두 경로의 shape이 일치해야 덧셈이 가능하다.

BasicBlock은 3×3 convolution 두 개를 사용하고 expansion은 1이다. Bottleneck은 1×1, 3×3, 1×1의 순서로 연산하며 expansion은 4다. 예를 들어 입력 256채널, 기본 폭 64인 Bottleneck은 256→64→64→256으로 변환한다. groups=1일 때 bias와 normalization을 제외한 kernel 파라미터는 256×64 + 9×64² + 64×256 = 69,632개다. 같은 256채널의 3×3 convolution 두 개는 1,179,648개다. 이는 해당 예시의 kernel 개수 비교이며 모델 전체 성능 비교가 아니다. stride가 2이거나 채널이 달라지면 shortcut에도 1×1 projection과 normalization을 적용한다. 현재 Bottleneck은 두 번째 convolution에 stride를 적용하는 형태다.[^3]

## 독립 Block과 Attention의 조립

기존 Residual Block에 Attention을 추가하기 위해 별도의 ResNet 전체를 복제하는 대신, body 내부의 BasicBlock 또는 Bottleneck을 찾아 교체한다. SE와 CBAM은 각각 독립 모듈로 생성한다. 첫 BasicBlock의 출력 채널이 64라면 SE1d의 입력 채널도 64로 설정하고 DimConverter를 통해 2D 연산으로 바꾼 뒤 기존 block과 Sequential로 묶는다.[^2]

![Attention injection](/diagrams/zae-engine/attention.svg)

**Figure 2.** — 기존 block의 출력 뒤에 Attention을 삽입하는 구조. residual branch 내부에 삽입하는 것과는 구별된다.

SE는 각 채널의 공간 평균을 구해 채널별 중요도를 계산한다. 64채널, reduction=8이면 평균 벡터를 64→8→64로 변환하고 sigmoid를 적용한다. 입력 feature map $X$와 채널 gate $g$의 곱 $Y_{c,h,w}=X_{c,h,w}g_c$가 출력이다. CBAM의 공간 경로는 채널 방향 max와 mean을 결합한 뒤 convolution과 sigmoid로 위치별 gate를 만든다. 다만 현재 CBAM1d의 forward는 SE가 이미 입력을 곱한 결과를 다시 입력에 곱한다. 따라서 일반적인 CBAM의 $Xg$ 대신 공간 gate 이전에 $X^2g$가 계산된다. 또한 공간 pooling의 dim=1은 채널 축을 의미한다. 이 구현 차이는 논문과 동일한 동작을 주장할 수 없는 이유다.[^4]

이 방식은 기존 block 객체를 유지하면서 새로운 연산을 추가한다. 다만 대상 타입이 제한되며 이미 Sequential로 감싼 block은 같은 탐색 조건에 걸리지 않는다. 새 Attention 가중치는 pretrained ResNet의 가중치에 포함되지 않는다. 논문 전체 설정 및 정확도 재현과 조립 후 forward 성공은 별도로 검증해야 한다.

[^1]: [CNNBase](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/builds/cnn.py)
[^2]: [ResNet foundations](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/foundations/resnet.py)

[^3]: [Residual blocks](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/resblock.py)
[^4]: [Attention modules](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py)
