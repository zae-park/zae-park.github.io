---
title: "zae-engine: 블록 기반 CNN 아키텍처 설계"
date: 2026-12-21 12:00:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 2
mathjax: true
summary: "CNNBase가 깊이와 출력 채널을 따로 다루는 과정을 추적하고, 블록 바깥에 SE를 붙일 때 달라지는 실험 조건을 확인한다."
---

이미지 분류 실험에서는 블록 반복 수와 블록 내부의 연산 구조를 독립적으로 변경할 필요가 있다. 반복 수만 늘리는 경우와 Bottleneck으로 교체하는 경우에는 모델 조립에 미치는 영향이 다르다. 후자의 경우 마지막 분류기의 입력 채널도 512에서 2,048로 달라진다.

PyTorch 연구 프레임워크 zae-engine의 `CNNBase`로 이 두 변경을 따라가 보자. 여기서 비교하는 구현 방식은 코드의 설계 효과를 살펴보기 위해 구성한 예다.[^1]

![ResNet 18, 34, 50의 단계별 해상도와 블록 수, 채널 수](/diagrams/zae-engine/stages.svg)

**[Figure 1]** — 위는 공통 해상도, 아래 각 행은 반복 수와 출력 채널이다. 면의 크기와 장수는 도식화했다. Stem은 64채널이고 전역 풀링 후 채널 수는 S4와 같다.

## 블록의 계약과 모델 조립

같은 해상도에서 블록을 반복하는 묶음을 스테이지라고 하자. 첫 스테이지에 블록 세 개를 넣고 마지막에 열 개 클래스를 예측하는 모델을 직접 쓰면 다음처럼 시작할 수 있다. 중간 세 스테이지는 생략했다.

```python
from torch import nn
from zae_engine.nn_night.blocks.resblock import BasicBlock, Bottleneck

stage = nn.Sequential(
    BasicBlock(64, 64), BasicBlock(64, 64), BasicBlock(64, 64)
)
fc = nn.Linear(512, 10)
```

여기서 클래스 이름만 `Bottleneck`으로 바꾸면 두 번째 블록부터 실패한다. 생성자의 둘째 인자 64는 기준 폭이고, 첫 블록의 실제 출력은 그 네 배인 256채널이다. 둘째와 셋째는 `Bottleneck(256, 64)`로 고쳐야 한다. 뒤쪽 스테이지 경계까지 맞춰도 마지막에 `Linear(512, 10)`이 남아 있다면 [2, 2048]과 행렬 곱을 할 수 없다.

모델별 자식 클래스를 만들고 부모가 입력부와 `forward`를 맡으면 순회를 공유할 수 있다. 모델마다 중간 출력을 꺼내는 위치까지 다르다면 이런 구분이 유용하다. 그런데 지금 바뀌는 것은 각 스테이지의 반복 수와 블록 종류뿐이다. 자식마다 본체와 분류기를 다시 선언하면 같은 배수를 서로 먼 두 곳에 적어야 한다.

`CNNBase`는 그 배수를 블록의 클래스 속성 `expansion`으로 읽는다. **블록은 자신이 내보낼 폭을 약속하고, 조립하는 쪽은 그 값을 다음 층의 입력으로 쓴다.** 덕분에 블록 안의 합성곱이 몇 개인지 조립 코드가 셀 필요가 없다.

## 첫 블록과 나머지 블록의 입력이 갈리는 곳

[2, 3, 224, 224] 이미지를 넣으면 `stem`의 7×7 합성곱과 최대 풀링이 각각 보폭 2로 한 변을 112, 56까지 줄인다. 이제 `body`가 받는 텐서는 [2, 64, 56, 56]이다. 여기까지는 아직 어느 블록을 선택했는지 알 필요가 없다.

`body`를 만들 때는 달라진다. `make_body`의 호출을 그룹 수와 정규화 인자를 생략해 줄이면 다음과 같다.

```python
def stage_for(block, incoming, width, count, stride):
    first = block(incoming, width, stride=stride)
    rest = [block(width * block.expansion, width)
            for _ in range(count - 1)]
    return nn.Sequential(first, *rest)
```

첫 블록은 직전 출력과 새 스테이지 사이의 차이를 흡수한다. Bottleneck의 첫 스테이지는 보폭 1인데도 64채널을 256으로 바꾸므로 입력을 더하는 Shortcut에도 1×1 합성곱이 필요하다. 둘째 스테이지에서는 기준 폭이 128로 커진다. 첫 블록이 [2, 256, 56, 56]을 [2, 512, 28, 28]로 바꾼다. 본 경로의 3×3 합성곱과 Shortcut의 1×1 합성곱이 모두 보폭 2를 써야 같은 위치끼리 더할 수 있다.[^3]

나머지 블록은 이미 확장된 채널을 받고 기본 보폭 1을 쓴다. 첫 블록을 통째로 복제하면 입력 채널이 어긋날 뿐 아니라 해상도까지 계속 줄어든다. 반대로 이 반복 구간에 블록을 더하면 스테이지의 출력은 그대로다.

![반복 블록의 두 합성곱과 병목의 세 합성곱을 우회 경로와 비교](/diagrams/zae-engine/blocks.svg)

**[Figure 2]** — 첫 스테이지의 반복 블록이다. 숫자는 커널 크기와 출력 채널이다. 오른쪽 우회 경로는 입력을 그대로 더한다. 정규화와 중간 활성화는 생략했다.

Bottleneck이 양쪽에 1×1 합성곱을 둔 효과도 이 지점에서 보인다. 그룹 수 1에서 세 커널의 가중치는 16,384개, 36,864개, 16,384개로 총 69,632개다. 입출력을 똑같이 256으로 둔 채 3×3 두 개로 처리하면 1,179,648개가 필요하다. 64채널 BasicBlock과 직접 비교하는 수치는 아니다. 병목이 아끼는 것은 넓은 채널에서 수행할 공간 연산이고, 다음 블록으로 보내는 텐서는 여전히 넓다.

## 깊이와 채널 수의 독립적인 구성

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

처음 두 실행에서 블록 수는 8개에서 16개로 늘어난다. 출력은 둘 다 [64, 56, 56], [128, 28, 28], [256, 14, 14], [512, 7, 7] 순이다. 배치 축은 생략했다. 마지막 실행은 16개를 유지하고 블록만 바꿨다. 공간 크기는 같고 채널만 256, 512, 1,024, 2,048로 바뀐다.

분류를 맡는 끝부분에서 `pool`은 각 채널을 값 하나로 평균하고 `flatten`은 배치 축을 남긴다. `fc`의 입력 채널은 `64 * 2**(4 - 1) * block.expansion`이라서 차례로 512, 512, 2,048이다. 세 모델 모두 출력은 [2, 10]이다. 따라서 깊이 실험과 달리 블록 교체 실험에는 분류기 파라미터 수의 변화도 포함된다. 같은 블록 수만으로 연산량을 통제했다고 볼 수 없다.

## 덧셈까지 끝난 블록에 SE 붙이기

이번에는 채널 수를 유지하면서 이미지별로 채널의 세기를 조절해 보자. Squeeze-and-Excitation(SE)은 공간 평균으로 채널마다 계수를 하나 만든다. [2, 64, 56, 56]에서 [2, 64, 1, 1]을 얻고, 두 1×1 합성곱으로 64채널을 8로 줄였다가 복원한 뒤 시그모이드를 적용한다. 어떤 채널의 계수가 0.25라면 그 채널의 `[[2, 4], [6, 8]]`은 `[[0.5, 1], [1.5, 2]]`가 된다.[^4]

어디에 곱할지는 별개다. 본 경로가 2, Shortcut이 6인 한 위치에서 같은 계수 0.25를 써 보자. 본 경로에만 곱하면 더한 값은 6.5다. 더하고 ReLU를 거친 뒤 전체에 곱하면 2다. 전자를 실험하려면 잔차 블록 내부를 열어야 한다. 후자라면 두 블록 구현을 모두 고칠 필요가 없다.

![기존 블록이 Sequential의 첫 자식이 되고 SE가 두 번째 자식으로 추가된 구조](/diagrams/zae-engine/injection.svg)

**[Figure 3]** — SE가 받는 값은 Shortcut을 더하고 ReLU를 통과한 블록 출력이다.

`se_injection`은 `body[i][j]`에서 두 잔차 블록 타입을 찾아 `blk.ch_out * blk.expansion` 채널의 SE를 준비한다. 1차원용 SE를 영상용으로 변환한 뒤 `nn.Sequential(blk, se_module)`로 원래 자리를 교체한다. 폭 계약을 만족하는 새 블록도 이 타입 검사에 걸리지 않으면 주입 대상에서 빠진다.[^2]

```python
from zae_engine.models.foundations.resnet import se_injection

model = CNNBase(BasicBlock, 3, 10, 64, [2, 2, 2, 2])
old = model.body[0][0]
before = {id(p) for p in model.parameters()}
wrapped = se_injection(model)
assert wrapped is model and model.body[0][0][0] is old
assert all(id(p) not in before for p in model.body[0][0][1].parameters())
opt = torch.optim.SGD(model.parameters(), lr=0.1)
```

[고정 버전의 CPU 실험](https://github.com/zae-park/zae-park.github.io/blob/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series/data/02-cnn.json)에서 BasicBlock 모델은 11,186,378개에서 11,362,618개로, Bottleneck 모델은 23,555,018개에서 28,601,898개로 파라미터가 증가했다. 이는 고정 커밋의 측정값이며 SE 생성자 변경에 따라 달라질 수 있다.

원본과 주입본을 두 변수에 담아도 같은 모델을 가리킨다. 기존 블록의 파라미터 객체는 살아 있지만 체크포인트 경로에는 `.0`이 한 단계 더 생긴다. 주입 전에 만든 옵티마이저에는 새 SE의 파라미터도 없다. 두 실험을 비교할 때는 같은 초기 상태를 별도 모델에 불러오고 한쪽에만 SE를 붙인 뒤, **조립을 마친 각각의 모델에서 옵티마이저를 만든다.**

다음 편에서는 이 조립 규칙을 복원 모델에 적용한다. 분류 점수 대신 여러 해상도의 중간 출력을 어디서 꺼낼지가 관건이다.

[^1]: [CNNBase](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/builds/cnn.py)
[^2]: [ResNet foundations](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/foundations/resnet.py)

[^3]: [Residual blocks](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/resblock.py)

[^4]: [Attention modules](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py)
