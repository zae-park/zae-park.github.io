---
title: "zae-engine: 1차원 합성곱을 2차원으로 옮길 때 달라지는 값들"
date: 2026-12-21 12:01:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 2
mathjax: true
summary: "같은 채널 수로도 가중치가 96개에서 288개로 늘어나는 이유와 DimConverter가 복사하는 설정의 범위를 살펴본다."
---

심전도에서 채널마다 시간축 평균을 구하던 코드를 이미지에 옮긴다고 하자. 채널 하나를 숫자 하나로 요약한다는 목적은 같다. 그런데 길이 방향으로만 평균을 내던 코드를 그대로 쓰면 이미지에서는 높이나 너비가 남는다. 채널 하나를 대표해야 할 값이 위치에 따라 달라진다.

PyTorch 연구 프레임워크 zae-engine의 `DimConverter`는 이미 만들어진 모델에서 공간축 수에 따라 달라지는 층을 찾아 교체한다.[^1] 이때 유지되는 것은 어디까지일까. 먼저 합성곱 한 칸이 읽는 값부터 세어 보자.

## 한 칸의 출력을 만드는 아홉 개의 입력

PyTorch 합성곱은 커널을 뒤집지 않고 같은 위치의 값끼리 곱해 더하는 상호상관이다. 입력을 $x$, 커널 가중치를 $W$, 편향을 $b$라고 하자. 그룹 수와 보폭, 팽창률은 모두 1이고 가장자리에 값을 덧대지 않는다. 1차원에서는 출력 채널 $o$의 위치 $t$마다 입력 채널 $c$를 돌며 길이 $k$의 구간을 읽는다.

$$
y_{o,t}=b_o+\sum_c\sum_{i=0}^{k-1}W_{o,c,i}x_{c,t+i}
$$

이미지에서는 출력 위치가 행 $h$와 열 $w$로 나뉜다. 한 변이 $k$인 정사각형 커널이라면 행 방향 이동량 $i$와 열 방향 이동량 $j$를 모두 더해야 한다.

$$
y_{o,h,w}=b_o+\sum_c\sum_{i,j=0}^{k-1}W_{o,c,i,j}x_{c,h+i,w+j}
$$

한 채널에 편향 없이 커널을 전부 1로 채우면 차이가 잘 보인다. 길이 3인 구간 [1, 2, 3]의 합은 6이다. 아래 4×4 입력에서 왼쪽 위의 3×3 영역은 연속된 1부터 9까지가 아니다. 행마다 네 번째 숫자를 건너뛴다.

```python
import torch
from torch import nn
import torch.nn.functional as F

x = torch.arange(1, 17, dtype=torch.float32).reshape(1, 1, 4, 4)
print(F.conv2d(x, torch.ones(1, 1, 3, 3))[0, 0].tolist())
```

![주황색 3×3 입력 영역을 합쳐 왼쪽 위 출력 54를 얻는 과정](/diagrams/zae-engine/correlation.svg)

**Figure 1.** — 한 출력에 영향을 주는 입력 범위를 수용 영역이라고 한다. 주황색 아홉 칸이 출력 54의 수용 영역이다.

첫 세 행에서 6, 18, 30을 얻어 더하면 54다. 한 칸 오른쪽으로 옮기면 1, 5, 9가 빠지고 4, 8, 12가 들어와 63이 된다. 한 축에서 커널을 놓을 자리는 4−3+1 = 2곳이므로 실행 결과는 `[[54.0, 63.0], [90.0, 99.0]]`이다.

## 채널 수가 같아도 새로 생기는 파라미터

이번에는 입력 채널을 4개, 출력을 8개로 두고 가장자리에 0을 한 칸씩 채운다. 같은 크기의 출력을 유지하면서 층을 교체했을 때 어떤 파라미터가 생겼는지 직접 세어 보자. 위 코드에 이어 PyTorch 2.5.1에서 실행한 예다.

```python
from zae_engine.models.converter.dim_converter import DimConverter

src = nn.Sequential(nn.Conv1d(4, 8, 3, padding=1, bias=False), nn.ReLU())
dst = DimConverter(src).convert("1d -> 2d")
for net, shape in [(src, (2, 4, 128)), (dst, (2, 4, 56, 56))]:
    conv = net[0]
    print(tuple(conv.weight.shape), conv.bias is not None,
          sum(p.numel() for p in net.parameters()))
    print(tuple(net(torch.zeros(shape)).shape))
```

원본 출력은 [2, 8, 128], 변환한 출력은 [2, 8, 56, 56]이다. 각 출력 채널은 여전히 입력 채널 네 개를 모두 읽는다. 다만 채널마다 읽는 위치가 세 곳에서 아홉 곳으로 늘어 가중치 모양도 [8, 4, 3]에서 [8, 4, 3, 3]으로 바뀐다.

![한 줄의 세 칸과 평면의 아홉 칸을 읽는 커널 비교](/diagrams/zae-engine/dimension.svg)

**Figure 2.** — 주황색은 입력 채널 하나에서 읽는 위치다. 입력 4채널과 출력 8채널을 모두 세면 커널 가중치는 96개에서 288개로 늘어난다. 편향은 제외했다.

그런데 코드가 출력하는 전체 파라미터 수는 96과 **296**이다. 원본에는 `bias=False`를 지정했는데 대상에는 출력 채널마다 편향이 하나씩 생겼다. 이 차이는 공간축이 늘어서 생긴 필연적인 비용일까.

### 생성자까지 전달되는 설정

`DimConverter`는 `named_modules()`에서 얻은 경로 `0`으로 첫 번째 합성곱을 찾는다. `correction_map`에서 `Conv1d`에 대응하는 `Conv2d`를 고른 뒤, 원래 층의 `__constants__`에 든 항목 중 대상 생성자의 타입 주석에 이름이 있는 것만 넘긴다. 채널 수와 그룹 수는 그대로 가고 `kernel_size=(3,)`과 `padding=(1,)`은 각각 `(3, 3)`과 `(1, 1)`이 된다.

이 버전의 `Conv1d.__constants__`에는 `bias`가 없다. 새 `Conv2d`는 기본값인 `bias=True`로 만들어진다. 편향 없이 비교해야 한다면 변환 뒤 `dst[0] = nn.Conv2d(4, 8, 3, padding=1, bias=False)`로 명시해서 다시 세면 288개다. 어느 쪽이든 기존 가중치를 펼쳐 복사하지 않는다. 시계열에서 학습한 필터를 이미지에서도 쓰려면 어느 축으로 어떻게 분배할지 별도로 정해야 한다.

## 모듈 트리를 따라가면 남길 수 있는 코드

합성곱 하나만 바꾼다면 직접 새 층을 만드는 쪽이 짧다. 변환의 이점은 여러 층이 함께 작동할 때 드러난다. 채널별 계수를 구해 입력에 다시 곱하는 [SE1d의 구현](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py)을 보자. 등록된 층을 순서대로 새 `Sequential`에 담으면 마지막에 처음 입력을 다시 꺼내 곱하는 동작이 사라진다.

`convert`는 원본을 깊은 복사한 뒤 `pool`, `fc`, `fc2`처럼 이름이 붙은 자리에 새 층을 넣는다. 중첩된 경로는 점을 기준으로 나눠 부모 모듈까지 내려간다. `ReLU`와 `Sigmoid`는 원소 하나씩 처리하므로 복사본에 그대로 남는다. 무엇보다 입력을 따로 보관하고 곱하는 `forward`가 유지된다.

```python
from zae_engine.nn_night.blocks.spatial_attention import SE1d

signal = SE1d(64, 8)
image = DimConverter(signal).convert("1d -> 2d")
for layer, shape in [(signal, (2, 64, 128)), (image, (2, 64, 56, 56))]:
    x = torch.ones(shape)
    print(tuple(layer.fc(layer.pool(x)).shape), tuple(layer(x).shape))
```

신호에서는 평균을 내고 채널을 줄이면 [2, 8, 1], 이미지에서는 [2, 8, 1, 1]이다. 다시 64채널로 늘려 얻은 계수는 각각 [2, 64, 1]과 [2, 64, 1, 1]이다. 크기가 1인 축을 따라 같은 값을 반복해 곱할 수 있어 최종 출력은 각각 입력과 같은 [2, 64, 128]과 [2, 64, 56, 56]이 된다.

이 방식으로도 `forward`에 직접 쓴 `x.mean(dim=2)`는 바뀌지 않는다. 이미지에서는 너비가 남으므로 모든 공간축을 평균하려면 `x.mean(dim=tuple(range(2, x.ndim)), keepdim=True)`처럼 축을 고쳐야 한다. 등록된 층을 교체하는 것과 Python 코드의 의미를 바꾸는 일 사이의 경계다.

### 깊이축의 간격이 다른 영상

변환 방향을 나타내는 문자열도 주의해서 써야 한다. 두 쪽이 같으면 복사본을 반환하고, 다르면 문자열의 대소로 방향을 정해 매핑을 한 번 적용한다. `1d -> 3d`라고 써도 `Conv1d`가 한 번에 `Conv3d`가 되지 않는다. 한 단계씩 바꾸고 실제 클래스와 커널 크기를 확인하는 편이 안전하다.

축을 늘릴 때는 튜플의 첫 값을 반복하고 줄일 때는 끝 값을 버린다. 그래서 (3, 5)를 늘리면 (3, 3, 3)이 되고 다시 줄여도 (3, 3)이다. 단면 사이 간격이 넓은 의료 영상에서 인접 단면을 섞고 싶지 않다면 (1, 3, 5)가 적합할 수 있다. 이런 경우에는 처음부터 생성자에 합성곱과 풀링을 만드는 함수를 넘겨 축마다 범위를 지정하는 편이 낫다. 공통 계산을 한 번만 작성하면서도 어떤 이웃을 읽을지 실험자가 직접 정할 수 있다.

[^1]: [DimConverter](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/converter/dim_converter.py)
