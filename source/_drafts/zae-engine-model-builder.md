---
title: "zae-engine: 잔차 블록을 바꾸면 달라지는 채널 수와 연결 방식"
date: 2026-12-21 12:00:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 1
mathjax: true
summary: "CNNBase가 두 종류의 잔차 블록을 연결하는 과정을 따라가고, 블록 뒤에 채널별 가중치를 곱하는 SE를 붙여 본다."
---

이미지 분류기의 마지막 합성곱을 통과한 텐서가 [2, 512, 7, 7]이다. 블록을 바꿨더니 [2, 2048, 7, 7]이 됐다. 두 모델 모두 이미지 두 장을 열 개 클래스로 분류하는데, 첫 모델에서 쓰던 `Linear(512, 10)`을 그대로 붙이면 행렬 곱부터 실패한다.

PyTorch 기반 연구 프레임워크 zae-engine에서 `CNNBase`가 하는 일은 이처럼 한 곳의 선택이 다른 층에 미치는 영향을 계산하는 것이다. 깊이만 바꿔 보려는 실험과 블록의 내부 연산을 바꾸려는 실험을 구분하려면 어떤 숫자가 어디에서 결정되는지부터 살펴봐야 한다.[^1]

## 반복 횟수와 채널 폭을 따로 바꾸기

같은 해상도에서 잔차 블록을 반복하는 묶음을 스테이지라고 하자. 아래 코드에서 마지막 목록은 스테이지마다 넣을 블록 수다. 처음 두 모델은 이 목록만 바꾸고, 두 번째와 세 번째는 목록을 고정한 채 블록을 바꾼다. 가중치는 새로 초기화하며 정확도는 측정하지 않는다.

```python
import torch
from zae_engine.models.builds.cnn import CNNBase
from zae_engine.nn_night.blocks.resblock import BasicBlock, Bottleneck

x = torch.zeros(2, 3, 224, 224)
with torch.inference_mode():
    for block, counts in [(BasicBlock, [2, 2, 2, 2]),
                          (BasicBlock, [3, 4, 6, 3]),
                          (Bottleneck, [3, 4, 6, 3])]:
        net = CNNBase(block, 3, 10, 64, counts).eval()
        z = net.stem(x)
        shapes = []
        for stage in net.body:
            z = stage(z)
            shapes.append(tuple(z.shape[1:]))
        print(sum(counts), shapes, net.fc.in_features, tuple(net(x).shape))
```

처음 두 줄은 블록 수가 8개와 16개로 다르지만 네 스테이지의 출력 크기가 전부 같다. 마지막 분류기에 들어가는 값도 이미지당 512개다. 세 번째 줄에서는 블록 수가 16개로 그대로인데 분류기 입력이 2,048개로 늘어난다. 세 번 모두 최종 출력은 [2, 10]이다.

![BasicBlock과 Bottleneck 모델의 스테이지별 반복 횟수와 출력 크기](/diagrams/zae-engine/builder.svg)

**Figure 1.** — 첫 번째와 세 번째 모델에 [2, 3, 224, 224]를 넣어 얻은 중간 출력이다. 숫자는 배치 축을 생략한 채널 수, 높이, 너비 순서다. 겹친 면의 수와 넓이는 변화를 알아보기 쉽게 압축했다.

두 모델 모두 입력부인 `stem`에서 보폭 2인 7×7 합성곱으로 한 변을 224에서 112로 줄인다. 정규화와 ReLU를 거친 뒤 보폭 2인 최대 풀링을 적용하면 [2, 64, 56, 56]이 된다. 이후 스테이지의 기본 폭은 64, 128, 256, 512로 두 배씩 늘어난다. 첫 스테이지는 해상도를 유지하고 그다음부터는 각 스테이지의 첫 블록만 보폭 2를 쓴다.

### 첫 블록을 따로 만드는 이유

실제 출력 채널 수는 기본 폭에 블록의 `expansion`을 곱한 값이다. `BasicBlock`은 1배, `Bottleneck`은 4배다. 따라서 첫 스테이지의 첫 Bottleneck은 64채널을 받아 256채널을 내놓는다. 두 번째 블록도 64채널을 받도록 첫 블록을 복제했다면 이 자리에서 연결이 끊긴다.

`make_body`는 첫 블록에 직전 스테이지의 출력 폭을 넘기고 나머지에는 이미 확장된 폭을 넘긴다. 두 번째 스테이지에 들어가면 첫 블록이 [2, 256, 56, 56]을 [2, 512, 28, 28]로 바꾼다. 마지막에는 적응형 평균 풀링으로 각 채널의 7×7 값을 하나로 줄인다. 이때 남는 채널 수가 바로 `fc.in_features`다.

## 덧셈이 가능한 두 경로 만들기

잔차 블록은 입력 $x$를 합성곱으로 변환한 값 $F(x)$에 지름길을 통과한 값 $P(x)$를 더한다.[^3]

$$
y = \operatorname{ReLU}(F(x) + P(x))
$$

앞의 256채널에서 512채널로 넘어가는 자리에서는 원래 입력을 그대로 더할 수 없다. 블록은 지름길에도 보폭 2인 1×1 합성곱과 정규화를 둬 양쪽 크기를 맞춘다. 반면 첫 스테이지의 **두 번째** 블록에서는 이미 채널과 해상도가 맞으므로 입력을 그대로 더할 수 있다. 이 위치를 고르면 지름길의 비용을 섞지 않고 두 블록의 내부를 볼 수 있다.

![첫 스테이지 두 번째 블록의 합성곱 경로와 지름길을 더한 출력](/diagrams/zae-engine/residual.svg)

**Figure 2.** — 두 경로를 더하고 ReLU를 통과한 출력은 왼쪽이 [2, 64, 56, 56], 오른쪽이 [2, 256, 56, 56]이다. 중간 정규화와 활성화는 생략했다.

왼쪽은 3×3 합성곱 두 번이 모두 64채널을 유지한다. 오른쪽은 1×1로 256채널을 64로 줄이고, 3×3으로 이웃을 섞은 뒤 다시 1×1로 256채널을 복원한다. 그룹 수가 1일 때 오른쪽의 커널 가중치는 차례로 16,384개, 36,864개, 16,384개로 총 69,632개다.

비교 기준을 같은 입출력 폭으로 맞춰 보자. 256채널을 내내 유지하는 3×3 합성곱 두 개라면 가중치가 2 × 256 × 256 × 9 = 1,179,648개다. 이 수는 그림 왼쪽의 64채널 블록에 해당하지 않는다. 병목 구조는 넓은 입출력 사이에서 공간 연산의 비용을 줄인다. 스테이지마다 보관하는 출력 자체는 오히려 넓으므로 전체 모델의 메모리 사용량까지 줄었다고 단정할 수 없다.

## 블록 뒤에서 채널별로 값 조절하기

이번에는 깊이와 채널 수를 그대로 두고, 이미지마다 유용한 채널을 더 많이 남기는 실험을 생각해 보자. Squeeze-and-Excitation(SE)은 각 채널의 공간 평균을 보고 0과 1 사이의 계수를 만든다. 한 채널 안에서는 위치에 관계없이 같은 계수를 곱한다. 예컨대 `[[2, 4], [6, 8]]`에 0.25를 곱하면 `[[0.5, 1], [1.5, 2]]`가 된다.[^4]

기존 블록의 `forward`에 이 계산을 넣으면 두 종류의 블록을 모두 고쳐야 한다. 대신 `se_injection`은 각 스테이지의 `body[i][j]`를 찾아 기존 객체와 새 SE를 `Sequential`로 묶는다. 덧셈과 ReLU까지 끝난 결과에 계수를 곱한다는 점이 중요하다. 합성곱 경로에만 계수를 곱하면 지름길의 값은 그대로 남아 다른 실험이 된다.[^2]

![SE를 붙이기 전후의 블록과 첫 여섯 채널의 값 변화](/diagrams/zae-engine/attention.svg)

**Figure 3.** — 아래 막대는 모든 입력값을 1로 둔 CPU 예제의 첫 여섯 채널이다. 새로 초기화한 SE의 동작을 보여 주며 학습된 중요도를 뜻하지 않는다.

첫 스테이지의 64채널 예제에서는 [2, 64, 56, 56]을 평균해 [2, 64, 1, 1]로 만든다. 두 1×1 합성곱이 채널을 8개로 줄였다가 64개로 되돌리고 시그모이드가 계수를 정한다. 첫 채널의 계수는 약 0.523이다. 입력이 모두 1이라 이 채널의 3,136개 위치가 모두 약 0.523이 된다. 출력 크기는 [2, 64, 56, 56] 그대로다.

이 방식은 기존 블록 객체를 유지하지만 모델 자체를 제자리에서 바꾼다. 원본과 비교하려면 삽입 전에 모델을 복사해야 한다. 또 기존 옵티마이저에는 새 SE의 파라미터가 없다. 두 모델을 비교할 때는 각각 조립을 마친 뒤 옵티마이저를 만드는 편이 안전하다.

[^1]: [CNNBase](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/builds/cnn.py)
[^2]: [ResNet foundations](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/foundations/resnet.py)

[^3]: [Residual blocks](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/resblock.py)
[^4]: [Attention modules](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py)
