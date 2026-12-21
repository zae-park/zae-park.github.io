---
title: "zae-engine: PyTorch 모델의 조립과 확장"
date: 2026-12-21 12:00:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 1
mathjax: true
summary: "CNNBase가 Block과 Stage를 구성하는 방식, 기존 모델에 Attention을 삽입하는 설계와 구현을 설명한다."
---

연구 모델을 구현할 때 새로운 아이디어를 코드로 옮기는 일과, 이미 구현했던 모델의 골격을 다시 작성하는 일은 구분하기 어렵다. 이미지 분류 모델의 깊이를 바꾸는 실험이라면 residual block의 반복 횟수만 바꾸면 되지만, 새로운 모델 클래스를 만들기 시작하면 입력 처리, 초기화, 채널 연결, classifier까지 다시 확인하게 된다.

zae-engine은 이러한 반복을 줄이기 위해 시작한 PyTorch 연구 프레임워크다. 연구자가 직접 모델과 학습 방식을 바꿀 수 있는 구조를 유지하면서 반복되는 구현을 공통화하고, 이후 ONNX나 TFLite 같은 실행 환경으로 옮길 때 확인해야 하는 연산의 종류와 구성 방식도 정리하려는 목적이었다. Lightning의 추상화가 내 연구 방식에는 충분히 유연하지 않다고 판단한 것도 개발 배경이다.

## 모델을 다시 작성하지 않고 실험 조건을 바꾸려면

동일한 이미지 분류 문제에서 세 가지 실험을 생각해 보자. 첫 번째는 기본 모델보다 block을 더 많이 쌓는 실험, 두 번째는 block 내부 연산을 바꾸는 실험, 세 번째는 각 block 출력에 채널 attention을 적용하는 실험이다. 이 세 실험에서 바뀌어야 할 코드는 서로 다르다.

| 실험 | 변경할 요소 | 유지할 요소 |
|---|---|---|
| 깊이 변경 | Stage별 block 반복 횟수 | Stem, block 종류, classifier 구성 규칙 |
| Block 교체 | BasicBlock 또는 Bottleneck | Stage 구성 규칙, 입력 및 출력 클래스 수 |
| Attention 추가 | Block 출력에 적용할 연산 | 기존 block 객체, stem, classifier |

모델마다 별도 클래스를 작성하면 이 구분은 코드 복사본 사이의 차이로만 남는다. 반대로 모든 convolution의 kernel, stride, padding을 생성자 인자로 노출하면 자주 사용하는 모델을 만들 때도 세부 설정을 반복해야 한다. CNNBase는 그 중간 지점을 택했다. 반복되는 CNN 골격을 Builder에 두고, 연구 가설에 따라 달라지는 block 종류와 반복 횟수, 기본 채널 폭 등을 입력받는다. Attention처럼 이미 구성한 모델에 추가할 수 있는 연산은 별도의 조립 함수로 분리한다.

## Builder가 모델의 구조를 결정하는 과정

CNNBase의 주요 입력은 block 클래스, 입력 채널 수, 출력 클래스 수, 기본 채널 폭, stage별 반복 횟수다. groups와 normalization도 지정할 수 있다. 예를 들어 RGB 이미지의 10개 클래스 분류 모델을 구성할 때 다음과 같이 호출한다.[^1]

```python
model = CNNBase(BasicBlock, 3, 10, 64, [2, 2, 2, 2])
```

이 호출은 네 개 stage에 BasicBlock을 두 개씩 배치하라는 의미다. Builder는 먼저 7×7 convolution, normalization, ReLU, max pooling으로 stem을 구성한다. 이어 각 stage의 기본 채널을 결정하고 block을 반복 생성한다. 마지막에는 adaptive average pooling과 linear layer를 붙인다. 연구자가 각 block 사이의 채널 수나 classifier의 입력 크기를 직접 지정하지 않는 이유는 이 값들이 이미 전달한 설정에서 결정되기 때문이다.

### Stage의 첫 Block과 나머지 Block

생성자의 핵심 반복문을 연결 규칙 중심으로 발췌하면 다음과 같다.[^1]

```python
for i, l in enumerate(layers):
    ch_o = width * (2**i)
    ch_i = ch_o if i == 0 else ch_o * self.block.expansion // 2
    body.append(self.make_body(
        blocks=[block] * l,
        ch_in=ch_i,
        ch_out=ch_o,
        stride=2 if i else 1,
    ))
```

여기서 ch_o는 stage의 기본 채널 폭이지 반드시 block의 최종 출력 채널은 아니다. Block 클래스가 제공하는 expansion을 곱해야 실제 출력 채널을 알 수 있다. BasicBlock의 expansion은 1, Bottleneck은 4다.

예를 들어 Bottleneck과 width=64를 선택하면 첫 stage의 첫 block은 stem에서 전달된 64채널을 받아 256채널을 출력한다. 같은 stage의 두 번째 block은 이미 256채널을 입력받으므로 make_body는 첫 block과 이후 block의 입력 채널을 다르게 구성한다. 다음 stage의 첫 block은 256채널을 받아 기본 폭 128에 expansion 4를 적용한 512채널을 출력한다. 이때 stride=2가 적용되어 공간 해상도도 줄어든다. 나머지 block은 같은 채널과 해상도를 유지한다.

![CNNBase tensor shapes](/diagrams/zae-engine/builder.svg)

**Figure 1.** — BasicBlock과 Bottleneck의 Stem 및 Stage별 채널과 공간 크기 비교. 배치 축은 생략했으며 두 분류기의 출력은 [2, 10]이다.

그림에서 Feature Map의 면적은 공간 해상도의 변화를, 겹친 면은 채널 축을 나타낸다. 실제 채널 수만큼 면을 그리지 않고 압축하여 표현했으며, 각 Stage의 반복 횟수와 정확한 Shape은 옆에 표기했다. 그림은 [2,3,224,224] 입력을 가정해 계산한 shape이다. 두 모델의 stem 출력은 [2,64,56,56]으로 같지만 마지막 stage의 출력은 각각 [2,512,7,7]과 [2,2048,7,7]이다. Builder는 마지막 stage의 기본 폭과 expansion을 사용해 linear layer의 입력 크기를 결정한다. 따라서 block을 교체하더라도 classifier를 별도로 수정할 필요가 없다.

### Block이 담당하는 연산

Builder가 채널 연결과 반복을 담당한다면 block은 입력을 어떻게 변환할지 담당한다. Residual 연결에서는 변환 경로 F(x)와 identity 또는 projection 경로 P(x)의 shape이 일치해야 한다. 출력은 $\operatorname{ReLU}(F(x)+P(x))$다.

BasicBlock은 두 개의 3×3 convolution을 사용한다. Bottleneck은 1×1 convolution으로 채널을 줄이고 3×3 convolution으로 공간 연산을 수행한 뒤 1×1 convolution으로 채널을 확장한다. 예를 들어 256채널 입력을 기본 폭 64인 Bottleneck으로 처리하면 256→64→64→256이 된다. groups=1이고 bias와 normalization을 제외하면 kernel 가중치는 69,632개다. 동일한 256채널을 유지하는 두 개의 3×3 convolution은 1,179,648개다. 이는 특정 block의 계산 예시이며 모델 전체 성능 비교는 아니다.[^3]

Bottleneck의 세 convolution을 나누어 계산하면 첫 1×1은 256×64=16,384개, 3×3은 64×64×9=36,864개, 마지막 1×1은 64×256=16,384개다. 공간 연산을 좁은 채널 공간에서 수행하는 것이 핵심이다. 반면 첫 stage의 첫 block처럼 입력이 64채널이고 출력이 256채널이면 shortcut에도 1×1 projection이 필요하다. 이 경우에는 shortcut 가중치까지 별도로 계산해야 한다.

![Residual block architecture](/diagrams/zae-engine/residual.svg)

**Figure 2.** — 첫 stage의 두 번째 block에서 실제 convolution 출력 shape을 추출한 내부 구조. Shortcut은 입력을 그대로 전달하며, convolution 사이의 normalization과 activation은 간략화했다.

첫 block은 stage 경계의 채널이나 해상도를 맞추는 역할을 하지만 두 번째 block은 이미 맞춰진 shape을 입력받는다. 이 경우 shortcut에 별도 projection이 필요하지 않다. 위 그림은 이 조건에서 두 block의 공간 연산과 채널 변화를 비교한다.

Block 내부의 shortcut은 stride나 채널이 달라질 때 projection을 사용한다. 즉 Builder는 stage 사이의 연결 규칙을 담당하고 block은 자신의 내부 연산과 residual 덧셈에 필요한 shape 정합성을 담당한다. 이 책임 분리가 block 교체를 가능하게 한다.

## 구성된 모델에 새로운 연산을 추가하는 방법

깊이와 block 종류는 모델을 생성할 때 결정하지만, attention은 기존 block 출력에 추가하는 방식으로 구현할 수 있다. zae-engine의 SE 삽입 함수는 body의 각 stage와 block을 순회하고 BasicBlock 또는 Bottleneck을 찾으면 해당 객체와 새 SE 모듈을 Sequential로 묶는다.[^2]

개념적으로 교체 전에는 body[i][j]가 기존 block 하나를 가리키고, 교체 후에는 body[i][j]가 기존 block과 attention을 순서대로 실행하는 컨테이너를 가리킨다. 기존 block의 객체와 파라미터는 유지된다. 새 attention에 필요한 채널 수는 block의 기본 출력 폭과 expansion에서 얻는다. 따라서 stage 번호에 따른 채널 목록을 삽입 함수에 따로 전달할 필요가 없다.

SE 모듈은 1D 연산으로 정의되어 있으며 삽입 시 DimConverter를 사용해 2D 연산으로 구성한다. 이 차원 변환 방식은 다음 포스트에서 다룬다.

![Attention injection](/diagrams/zae-engine/attention.svg)

**Figure 3.** — Block 출력에 적용되는 SE의 내부 연산. 공간 평균과 두 합성곱으로 채널 가중치를 계산한 뒤 원본 feature에 곱한다.

그림의 마지막 막대 높이는 고정 seed로 초기화한 SE에 합성 입력을 전달해 얻은 CPU 실행 결과이며 학습된 모델의 결과는 아니다. Pooling은 채널별 공간 평균을 구하고, 두 convolution은 채널 사이의 관계를 반영하여 가중치를 계산한다. 이 가중치는 공간 위치마다 별도로 계산되는 것이 아니라 같은 채널의 모든 위치에 공유된다.

SE가 기존 block 뒤에 붙을 수 있는 이유는 입력과 출력 shape이 동일하기 때문이다. 첫 stage의 [2,64,56,56] feature를 공간 평균하면 [2,64,1,1]이 된다. reduction=8인 두 합성곱은 이를 [2,8,1,1]과 [2,64,1,1]로 변환하고 sigmoid로 채널 가중치를 구한다. 원래 feature에 채널별 가중치를 곱하면 출력은 다시 [2,64,56,56]이다.[^4] 예를 들어 한 채널의 값이 [[2,4],[6,8]]이고 가중치가 0.25라면 결과는 [[0.5,1],[1.5,2]]다.

ResNet-18의 경우 총 8개 block에 이 연산을 삽입할 수 있다. 첫 stage에는 64→8→64채널의 SE가, 마지막 stage에는 512→64→512채널의 SE가 구성된다. CBAM 삽입 함수도 동일한 순회 및 교체 방식을 사용한다.

## 연구 가설을 모델 설정으로 표현하기

앞서 정의한 실험은 다음처럼 모델 구성 코드의 차이로 표현할 수 있다.

```python
baseline = CNNBase(BasicBlock, 3, 10, 64, [2, 2, 2, 2])
deeper = CNNBase(BasicBlock, 3, 10, 64, [3, 4, 6, 3])
bottleneck = CNNBase(Bottleneck, 3, 10, 64, [3, 4, 6, 3])
attention = CNNBase(BasicBlock, 3, 10, 64, [2, 2, 2, 2])
se_injection(attention)
```

baseline과 deeper의 차이는 반복 횟수다. deeper와 bottleneck은 반복 횟수가 같지만 block 내부 연산과 expansion이 다르다. baseline과 attention은 기본 골격이 같고 후자에만 새로운 연산이 추가된다. 이 코드는 모델 구성 예시이며 실제 성능을 비교한 실험 결과는 아니다. 공정한 성능 비교에는 데이터, 초기화 조건, 학습 설정과 평가 절차를 별도로 통제해야 한다.

논문 기반 모델의 기본 설정을 사용하고 싶을 때는 resnet18 등의 생성 함수를 사용할 수 있다. pretrained 경로는 torchvision의 state dict 이름을 zae-engine의 stem과 body 이름으로 매핑하고 strict=True로 로드한다.[^2] 구조를 임의로 변경하면 기존 가중치가 그대로 호환되지는 않는다. 모델 구조를 재사용하는 것과 학습된 가중치를 재사용하는 것은 서로 다른 문제다.

[^1]: [CNNBase](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/builds/cnn.py)
[^2]: [ResNet foundations](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/foundations/resnet.py)

[^3]: [Residual blocks](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/resblock.py)
[^4]: [Attention modules](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py)
