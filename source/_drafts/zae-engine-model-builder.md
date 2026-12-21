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

PyTorch에서 연구한 모델을 다른 실행 환경으로 옮기려면 모델 구조와 연산을 다시 확인해야 한다. zae-engine은 연구 구현을 공통 구조로 정형화하되 연구자가 모델과 학습 방식을 직접 바꿀 수 있도록 시작한 프로젝트다. Lightning의 추상화가 내 연구 방식에는 충분히 유연하지 않다고 판단했다. 연구 코드에서 사용하는 연산과 모델 구성 방식을 일정하게 유지해 이후 ONNX나 TFLite로 옮기는 작업을 줄이는 것도 개발 목적이었다.

연구에서 비교하고 싶은 것은 대개 모델 전체가 아니라 특정 가설이다. 예를 들어 동일한 이미지 분류 문제에서 residual block의 깊이만 바꾸거나 채널 attention을 추가해 비교할 수 있다. 모델마다 별도 클래스를 복사하면 classifier, 초기화, stride까지 함께 달라질 위험이 있다. 공통 골격을 고정하고 변경할 요소를 생성자에 전달하면 비교 조건을 코드 구조에서 드러낼 수 있다.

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

**Figure 1.** — BasicBlock과 Bottleneck의 Stem 및 Stage별 채널과 공간 크기 비교. 배치 축은 생략했으며 두 분류기의 출력은 [2, 10]이다.

논문 기반 기본 설정은 출발점이다. 예를 들어 resnet18 함수는 1000개 출력과 지정된 반복 횟수를 사용하지만, Builder를 직접 호출하면 출력 수와 깊이를 바꿀 수 있다. pretrained 경로는 torchvision의 state dict 이름을 stem과 body의 이름으로 매핑하고 strict=True로 로드한다.[^2] 임의 구조로 변경한 모델에 기존 가중치가 그대로 호환되는 것은 아니다.

### 생성자에서 선택하는 것과 고정하는 것

모델을 만들 때마다 각 convolution의 kernel, padding, stride, normalization을 모두 전달하도록 만들 수도 있다. 하지만 자주 사용하는 ResNet 계열에서는 stage의 첫 block만 해상도를 줄이고 나머지는 같은 해상도를 유지하는 규칙이 반복된다. CNNBase는 이 규칙을 내부에 두고 연구자가 바꿀 항목을 줄였다. `width`는 첫 stage의 기본 채널 수, `layers`는 stage별 block 개수, `ch_out`은 최종 분류 점수의 개수다. normalization을 바꾸고 싶을 때는 `norm_layer`를 전달한다.

```python
# 깊이만 변경
shallow = CNNBase(BasicBlock, 3, 10, 64, [2, 2, 2, 2])
deep = CNNBase(BasicBlock, 3, 10, 64, [3, 4, 6, 3])
# Block의 내부 구조를 변경
bottleneck = CNNBase(Bottleneck, 3, 10, 64, [3, 4, 6, 3])
```

세 모델 모두 입력 [2, 3, 224, 224]에서 출력 [2, 10]을 만드는 구성이다. 아래 표의 축 순서는 [N,C,H,W]이며 N은 batch 크기, C는 채널 수, H와 W는 높이와 너비다.

| 위치 | BasicBlock | Bottleneck |
|---|---|---|
| Stem | [2,64,56,56] | [2,64,56,56] |
| Stage 1 | [2,64,56,56] | [2,256,56,56] |
| Stage 2 | [2,128,28,28] | [2,512,28,28] |
| Stage 3 | [2,256,14,14] | [2,1024,14,14] |
| Stage 4 | [2,512,7,7] | [2,2048,7,7] |
| Pool 및 flatten | [2,512] | [2,2048] |
| FC | [2,10] | [2,10] |

Builder는 block의 expansion을 읽어 다음 stage의 입력 채널과 FC의 입력 크기를 결정한다. 따라서 BasicBlock을 Bottleneck으로 바꿀 때 classifier의 입력을 512에서 2048로 직접 고칠 필요가 없다. 반복 횟수만 바꾸는 경우에는 stage의 출력 shape도 그대로 유지된다.

## Residual Block을 교체하면 달라지는 채널 수

Residual 연결은 입력을 그대로 전달하는 경로와 학습된 변환을 더한다. $F(x)$를 convolution과 normalization의 합성, $P(x)$를 identity 또는 projection이라 하면 출력은 $\operatorname{ReLU}(F(x)+P(x))$다. 두 경로의 shape이 일치해야 덧셈이 가능하다.

BasicBlock은 3×3 convolution 두 개를 사용하고 expansion은 1이다. Bottleneck은 1×1, 3×3, 1×1의 순서로 연산하며 expansion은 4다. 예를 들어 입력 256채널, 기본 폭 64인 Bottleneck은 256→64→64→256으로 변환한다. groups=1일 때 bias와 normalization을 제외한 kernel 파라미터는 256×64 + 9×64² + 64×256 = 69,632개다. 같은 256채널의 3×3 convolution 두 개는 1,179,648개다. 이는 해당 예시의 kernel 개수 비교이며 모델 전체 성능 비교가 아니다. stride가 2이거나 채널이 달라지면 shortcut에도 1×1 projection과 normalization을 적용한다. 현재 Bottleneck은 두 번째 convolution에 stride를 적용하는 형태다.[^3]

## 독립 Block과 Attention의 조립

기존 Residual Block에 Attention을 추가하기 위해 별도의 ResNet 전체를 복제하는 대신, body 내부의 BasicBlock 또는 Bottleneck을 찾아 교체한다. SE와 CBAM은 각각 독립 모듈로 생성한다. 첫 BasicBlock의 출력 채널이 64라면 SE1d의 입력 채널도 64로 설정하고 DimConverter를 통해 2D 연산으로 바꾼 뒤 기존 block과 Sequential로 묶는다.[^2]

![Attention injection](/diagrams/zae-engine/attention.svg)

**Figure 2.** — Block 출력에 적용되는 SE의 내부 연산. 공간 평균과 두 합성곱으로 채널 가중치를 계산한 뒤 원본 feature에 곱한다.

SE는 각 채널의 공간 평균을 구해 채널별 가중치를 계산한다. 예를 들어 첫 stage의 출력 [2,64,56,56]을 입력하면 평균 pooling 결과는 [2,64,1,1]이다. reduction=8인 두 개의 1×1 convolution은 이를 [2,8,1,1]과 [2,64,1,1]로 차례로 바꾼다. sigmoid를 거친 값은 채널별로 0과 1 사이에 놓인다. 각 채널의 56×56 위치에 동일한 가중치를 곱하므로 출력은 다시 [2,64,56,56]이다.[^4]

가령 한 채널의 2×2 feature map이 [[2,4],[6,8]]이고 계산된 가중치가 0.25라면 결과는 [[0.5,1],[1.5,2]]다. 공간 크기를 바꾸지 않고 채널 전체의 반응을 조절하는 것이다.

### 기존 모델을 복제하지 않고 Attention 추가하기

```python
model = resnet18(pretrained=False)
model = se_injection(model)
```

resnet18의 body에는 4개 stage와 총 8개 BasicBlock이 있다. 삽입 함수는 각 stage의 block을 순회하며 `body[i][j]`를 `Sequential(기존 block, 새 SE 모듈)`로 교체한다. 첫 stage에서는 64채널, 마지막 stage에서는 512채널을 SE 생성자에 전달한다. reduction=8일 때 내부 채널 수는 각각 8과 64가 된다. SE 모듈 자체에는 stage 번호나 이미지 해상도를 전달할 필요가 없다.

| Stage | Block 수 | SE 입력 채널 | SE 내부 채널 |
|---|---:|---:|---:|
| 1 | 2 | 64 | 8 |
| 2 | 2 | 128 | 16 |
| 3 | 2 | 256 | 32 |
| 4 | 2 | 512 | 64 |

기존 block의 객체와 파라미터는 그대로 남고 새 Attention 모듈의 파라미터만 추가된다. CBAM을 삽입하는 함수도 같은 순회 및 교체 방식을 사용한다. 모델의 stem, stage 구성, classifier를 다시 정의하지 않고 Attention을 추가하는 것이 이 설계의 핵심이다.


[^1]: [CNNBase](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/builds/cnn.py)
[^2]: [ResNet foundations](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/foundations/resnet.py)

[^3]: [Residual blocks](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/resblock.py)
[^4]: [Attention modules](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py)
