---
title: "zae-engine: 신호용 SE의 forward를 영상에서도 쓰는 모듈 교체 방식"
date: 2026-12-21 12:01:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 2
mathjax: true
summary: "DimConverter가 바꾸는 세 경로와 그대로 남는 곱셈을 추적하고, 새 층에서 편향과 커널 설정이 달라지는 조건을 검증한다."
---

신호 분류기에서 잘 쓰던 채널 강조 모듈을 영상 분류기에도 붙여 보자. 신호에서는 시간축 전체를, 영상에서는 높이와 너비 전체를 평균한다. 평균으로 구한 계수를 처음 입력에 곱하는 부분은 두 실험에서 똑같다. 그런데 합성곱과 풀링 층만 차례로 꺼내 영상용으로 바꾼 뒤 `Sequential`에 넣어 보면, 마지막에 남는 것은 채널별 계수뿐이다. 그 계수를 곱할 원래 입력은 어디에 남겨 둘까.

이 차이가 zae-engine의 `DimConverter`를 이해하는 출발점이다. 앞 글의 `se_injection`은 영상용 클래스가 필요한 자리에 신호용 `SE1d`를 만든 뒤 변환한다. 아래에서는 이 선택의 효과를 같은 모듈을 세 방식으로 구현하는 상황에 대입해 살펴본다.[^1]

## 재사용할 것은 층의 목록보다 입력을 다시 쓰는 방식이다

[SE1d의 실제 코드](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py)에서 입력 `x`는 두 번 등장한다.

```python
def channel_wise(self, x):
    vec = self.relu(self.fc(self.pool(x)))
    vec = self.sigmoid(self.fc2(vec))
    return vec

def forward(self, x):
    return x * self.channel_wise(x)
```

신호용과 영상용 클래스를 각각 작성하면 어느 축을 평균하는지 바로 읽힌다. 다만 계수를 곱하기 전에 원본을 한 번 더 더하는 실험을 한다면 두 클래스의 `forward`를 함께 바꿔야 한다. 한쪽만 수정해도 출력 크기는 같아서 단순한 크기 검사로는 차이를 찾기 어렵다.

새로 작성하는 모듈이라면 생성자에 `conv`와 `pool`을 만드는 함수, 즉 팩토리를 받는 방법이 있다. 신호는 `nn.Conv1d`와 `nn.AdaptiveAvgPool1d`, 영상은 각 2차원 버전을 넘긴다. `forward`는 한 벌이고, 편향이나 축별 커널도 생성 시점에 명시할 수 있다. 문제는 이미 만들어진 모델을 받았을 때다. SE가 여러 블록 안에 들어 있으면 그 함수들을 안쪽 생성자까지 전달하도록 바깥 조립 코드도 바꿔야 한다.

`DimConverter`는 생성이 끝난 뒤에 개입한다. **입력을 다시 사용하는 방법은 바깥 객체에 남겨 두고, 공간축 수에 의존하는 자식만 같은 이름으로 교체한다.** 그래서 어느 층을 교체할 수 있는지는 등록된 모듈 트리에 달려 있다.

![SE1d 복사본의 pool, fc, fc2가 2차원 층으로 바뀌고 relu와 sigmoid 및 forward는 유지된다](/diagrams/zae-engine/dimension.svg)

**[Figure 1]** — 같은 행은 같은 모듈 경로다. 변환 후에도 바깥 클래스 이름은 SE1d다. 영상용 층이 들어갔는지는 자식의 타입에서 확인할 수 있다.

## 이름이 그대로라서 이어지는 계산

```python
import torch
from torch import nn
from zae_engine.models.converter.dim_converter import DimConverter
from zae_engine.nn_night.blocks.spatial_attention import SE1d

signal = SE1d(64, 8)
image = DimConverter(signal).convert("1d -> 2d")
for path, layer in signal.named_modules():
    other = image.get_submodule(path)
    print(path, type(layer).__name__, type(other).__name__)
```

`find_convertable`은 `named_modules()`를 순회하며 변환 후보를 경로별로 모은다. `dim_correction`이 `correction_map`에서 `pool`의 `AdaptiveAvgPool1d`에 대응하는 `AdaptiveAvgPool2d`를 찾는다. 출력 크기 1은 영상에서 두 축을 모두 길이 1로 만든다. `fc`와 `fc2`는 이름과 달리 `Linear`가 아닌 1×1에 해당하는 합성곱이다. 각각 `Conv2d`로 바뀐다.

`fc` 한 층을 따라가 보자. `const_getter`가 원본의 `__constants__`에 나열된 속성을 읽고, 대상 생성자 `__init__.__annotations__`에도 이름이 있는 항목만 생성 인자로 쓴다. 채널 64와 8은 정수라 그대로이고 `kernel_size=(1,)`은 `(1, 1)`이 된다. `apply_new_dict`는 깊은 복사본의 해당 자리에 새 객체를 넣는다. 경로가 `0.fc`라면 먼저 `get_submodule("0")`으로 내려가 그 안의 `fc`를 바꾼다. 원본의 `fc`는 여전히 신호를 받는다.

복사된 `relu`와 `sigmoid`는 그대로 호출된다. 중요한 검사는 마지막 곱셈이다. 신호 하나와 이미지 한 장에서 각각 채널당 계수가 정말 하나씩 나오는지 확인해 보자.

```python
for layer, shape in [(signal, (2, 64, 128)), (image, (2, 64, 56, 56))]:
    x = torch.ones(shape)
    hidden = layer.fc(layer.pool(x))
    gate = layer.channel_wise(x)
    print(tuple(hidden.shape), tuple(gate.shape), tuple(layer(x).shape))
    assert gate.shape == (*shape[:2], *((1,) * (x.ndim - 2)))
    torch.testing.assert_close(layer(x), x * gate)
```

채널을 여덟 개로 압축한 중간값은 [2, 8, 1]과 [2, 8, 1, 1]이다. `fc2`가 64채널로 되돌리면 계수의 공간축은 모두 길이 1이다. PyTorch가 곱셈에서 이 축을 입력 크기에 맞춰 확장하는 브로드캐스팅 덕분에 출력은 [2, 64, 128]과 [2, 64, 56, 56]이 된다.

![시간축 또는 높이와 너비를 모두 줄인 계수와 높이만 줄여 너비가 남은 계수의 비교](/diagrams/zae-engine/correlation.svg)

**[Figure 2]** — 한 채널만 떼어 보면 잘못된 경우에도 곱셈은 성공한다. 아래 행에서는 열마다 다른 계수를 쓸 수 있어 채널 전체를 같은 값으로 조절한다는 조건이 깨진다.

`forward` 안에서 직접 `x.mean(dim=2, keepdim=True)`을 썼다면 변환기가 교체할 모듈이 없다. 너비 방향으로 0부터 55까지 증가하는 영상으로 차이를 확인할 수 있다.

```python
x = torch.arange(56.).expand(2, 64, 56, 56)
bad = x.mean(dim=2, keepdim=True)
good = x.mean(dim=tuple(range(2, x.ndim)), keepdim=True)
assert (x * bad).shape == (x * good).shape == x.shape
print(bad[0, 0, 0, :3].tolist(), good[0, 0].item())
```

높이만 평균하면 첫 세 열에서 `[0.0, 1.0, 2.0]`이 그대로 나온다. 공간축 전체의 평균은 27.5 하나다. 따라서 위 검사에서 출력 크기만 남기고 계수 크기 검사를 빼면 바로 이 종류의 오류를 놓친다.

## 같은 경로에 새로 생긴 여덟 개의 값

경로와 연산 순서가 맞아도 실험 조건은 달라질 수 있다. SE의 두 합성곱도 기본적으로 편향을 끄고 만든다. 이 설정이 어디서 사라지는지 효과를 세기 쉬운 커널 하나로 분리해 보자. 아래 결과는 PyTorch 2.5.1 기준이다.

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

출력은 [2, 8, 128]과 [2, 8, 56, 56]이다. 커널 가중치는 [8, 4, 3]에서 [8, 4, 3, 3]으로 바뀌므로 96개에서 288개로 늘어야 한다. 그런데 전체 개수는 296개다. `bias is not None`도 `False`에서 `True`로 바뀐다.

앞서 본 생성 인자 필터에서 `Conv1d.__constants__`에 없는 `bias`가 빠졌다. 대상 생성자는 기본값 `bias=True`를 적용해 출력 채널마다 하나씩 편향을 만든다. 경로 `0`을 `nn.Conv2d(4, 8, 3, padding=1, bias=False)`로 다시 지정하면 288개가 된다. 같은 이유로 영상용 SE의 `fc`와 `fc2`에도 각각 8개와 64개의 편향이 생긴다.

```python
assert signal.fc.bias is None and signal.fc2.bias is None
assert (image.fc.bias.numel(), image.fc2.bias.numel()) == (8, 64)
with torch.no_grad():
    src[0].weight.fill_(7)
fresh = DimConverter(src).convert("1d -> 2d")
assert not torch.any(fresh[0].weight == 7)
```

`convert`는 새 층에 원래 가중치를 불러오지 않는다. 신호 필터를 영상 커널의 가운데 행에 놓는 방법과 세 행에 나눠 넣는 방법은 서로 다른 응답을 낸다. 그 선택까지 필요한 사전 학습 실험에서는 새 층을 만든 뒤 별도의 가중치 이전 규칙을 적용해야 한다.

## 축마다 다른 간격을 보존하려면

```python
jump = DimConverter(src).convert("1d -> 3d")
assert isinstance(jump[0], nn.Conv2d)
plane = nn.Sequential(nn.Conv2d(4, 8, (3, 5)))
volume = DimConverter(plane).convert("2d -> 3d")
back = DimConverter(volume).convert("3d -> 2d")
print(volume[0].kernel_size, back[0].kernel_size)
```

패턴의 좌우가 같으면 깊은 복사본을 돌려주고, 다르면 문자열 비교로 방향을 정해 매핑을 **한 번만** 적용한다. 그래서 `1d -> 3d`의 결과도 여기서는 `Conv2d`다. 3차원까지 가려면 이 결과에 다시 `2d -> 3d`를 적용해야 한다.

축을 늘리는 규칙은 튜플의 첫 값을 반복하고, 줄이는 규칙은 마지막 값을 버린다. 출력은 `(3, 3, 3) (3, 3)`이다. 사라진 너비 5는 역방향으로도 돌아오지 않는다. 단면 사이가 멀어 이웃 단면을 섞지 않으려는 영상이라면 필요한 커널은 오히려 `(1, 3, 5)`일 수 있다. SE의 1×1처럼 축을 늘려도 의미가 분명한 경우와 달리, 여기서는 생성자에 팩토리를 받아 어떤 축에서 얼마만큼 읽을지 처음부터 지정하는 편이 낫다.

[^1]: [DimConverter](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/converter/dim_converter.py)
