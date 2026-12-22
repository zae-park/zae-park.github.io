---
title: "zae-engine: 모듈의 계산 구조를 유지하는 차원 변환"
date: 2026-12-21 12:01:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 4
mathjax: true
summary: "모듈 경로와 계산 구조를 유지하며 공간 차원에 의존하는 연산을 교체한다."
---

신호 분류기에서 잘 쓰던 채널 강조 모듈을 영상 분류기에도 붙여 보자. 신호에서는 시간축 전체를, 영상에서는 높이와 너비 전체를 평균한다. 평균으로 구한 계수를 처음 입력에 곱하는 부분은 두 실험에서 똑같다. 그런데 합성곱과 풀링 층만 차례로 꺼내 영상용으로 바꾼 뒤 `Sequential`에 넣어 보면, 마지막에 남는 것은 채널별 계수뿐이다. 그 계수를 곱할 원래 입력은 어디에 남겨 둘까.

이 차이가 zae-engine의 `DimConverter`를 이해하는 출발점이다. 2편의 `se_injection`은 영상용 클래스가 필요한 자리에 신호용 `SE1d`를 만든 뒤 변환한다. 아래에서는 이 선택의 효과를 같은 모듈을 세 방식으로 구현하는 상황에 대입해 살펴본다.

## 재사용할 것은 층의 목록보다 입력을 다시 쓰는 방식이다

신호 연구에서 개발한 모듈을 영상 연구에 사용하려면 가장 먼저 달라지는 것은 공간축의 개수다. ECG는 채널과 시간축을 가지지만 일반적인 영상은 채널과 높이, 너비를 가진다. 채널별 중요도를 추정하는 아이디어는 같더라도 평균을 구하는 축과 계수를 다시 곱할 때 필요한 형태는 다르다.

각 차원에 맞는 클래스를 별도로 구현하면 해당 입력에 최적화된 코드를 작성하기 쉽다. 문제는 Attention의 계산식을 수정할 때 모든 클래스에 같은 변경을 적용해야 한다는 점이다. 처음부터 차원별 모듈을 생성하는 Factory를 사용하면 중복을 줄일 수 있지만, 이미 작성된 모델을 활용하려면 그 모델의 생성 방식부터 변경해야 할 수도 있다.

기존 모듈을 변환하는 접근은 이러한 상황에서 유용하다. 다만 변환 가능한 것은 공간축의 차이만으로 설명되는 연산에 한정된다. 시간 순서를 이용하는 연산을 영상의 높이와 너비에 적용하는 것이 항상 같은 의미를 가지는 것은 아니다. 구조적 재사용과 연구 문제의 의미적 동등성을 구분해야 한다.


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

## 이름이 그대로라서 이어지는 계산

모듈의 목록을 가져오는 것과 실제 계산을 가져오는 것은 다르다. PyTorch에서 등록된 하위 모듈은 파라미터 관리와 장치 이동의 단위지만, Forward에서는 같은 모듈을 여러 번 호출하거나 이전 입력을 다시 사용할 수 있다. 등록 순서대로 모듈을 실행한다고 해서 원래 Forward가 재현되는 것은 아니다.

SE에서 원래 입력을 다시 사용하는 부분은 이 차이를 잘 보여준다. 공간 평균으로 만든 계수에는 원본의 각 위치에 대한 값이 남아 있지 않다. 따라서 계수만 다음 층으로 전달하는 구조로 바꾸면 채널을 강조한 Feature가 아니라 채널별 계수 자체가 출력된다. 원래 Forward를 유지하면서 내부 연산을 교체해야 하는 이유다.

하지만 이름을 유지하는 것만으로 충분하지는 않다. 새 모듈의 생성자 인자가 이전 모듈의 의미를 보존하는지 확인해야 한다. 예를 들어 서로 다른 두 공간축에 사용하던 Kernel 크기를 하나의 축으로 줄일 때 어느 값을 선택할지는 자동으로 결정할 수 있는 보편적인 규칙이 아니다.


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

![SE1d의 자식 경로별 1차원 및 2차원 모듈 비교](/diagrams/zae-engine/se-tree.svg)

**[Figure 1]** — pool, fc, fc2가 같은 이름으로 교체되므로 바깥 forward는 두 입력에서 같은 경로를 호출한다.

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

![신호와 영상의 공간 평균, 채널 축소와 확장, 원본과의 곱](/diagrams/zae-engine/gates.svg)

**[Figure 2]** — 전역 평균(GAP) 후 채널은 64 → 8 → 64로 바뀐다. 시그모이드 계수는 원래 입력의 모든 공간 위치에 곱해진다.

`forward` 안에서 직접 `x.mean(dim=2, keepdim=True)`을 썼다면 변환기가 교체할 모듈이 없다. 1부터 9까지 차례로 채운 3×3 행렬으로 차이를 확인할 수 있다.

```python
x = torch.arange(1., 10.).reshape(1, 1, 3, 3)
bad = x.mean(dim=2, keepdim=True)
good = x.mean(dim=tuple(range(2, x.ndim)), keepdim=True)
assert (x * bad).shape == (x * good).shape == x.shape
print(bad[0, 0, 0, :3].tolist(), good[0, 0].item())
```

높이만 평균하면 각 열의 평균 `[4.0, 5.0, 6.0]`이 나온다. 공간축 전체의 평균은 5 하나다. 따라서 위 검사에서 출력 크기만 남기고 계수 크기 검사를 빼면 바로 이 종류의 오류를 놓친다.

![1부터 9까지 채운 행렬의 전체 평균 5와 열 평균 4, 5, 6](/diagrams/zae-engine/mean.svg)

**[Figure 3]** — 두 결과 모두 원본에 곱할 수 있다. 채널마다 하나의 계수를 얻으려면 공간축 전체를 평균해야 한다.

## 전체 모델을 신호 처리에 사용하기

전체 모델을 변환한 뒤에는 입력과 출력의 형태를 확인하는 것부터 시작할 수 있다. 그러나 형태가 일치해도 계산이 의도대로 수행되는지는 별개의 문제다. 공간 평균의 경우 전체 공간축을 평균해야 하는데 하나의 축만 평균해도 후속 Broadcasting이 가능할 수 있다. 이때 모델이 실행된다는 사실만으로 채널별 계수의 의미가 유지되었다고 볼 수 없다.

아래의 작은 수치 예제처럼 각 채널의 평균을 직접 계산할 수 있는 입력을 사용하면 어떤 축이 실제로 처리되었는지 검증하기 쉽다. 이후에는 파라미터의 초기화, 학습 가능 여부, Gradient 전달을 확인해야 한다. 특히 구조를 변환하는 작업과 학습된 가중치를 이전하는 작업은 구분해야 한다. 영상의 2차원 Kernel을 시간축의 1차원 Kernel로 변환하는 데에는 별도의 가정이 필요하다.

실제 신호 연구에서는 Sampling Rate와 Receptive Field의 관계도 고려해야 한다. 같은 Kernel 크기 3이라도 250 Hz 신호에서 차지하는 시간 범위와 다른 Sampling Rate에서 차지하는 시간 범위는 다르다. 차원 변환은 모델의 구현을 재사용할 수 있게 하지만 연구 대상에 맞는 물리적 범위를 자동으로 결정해 주지는 않는다.


앞 편에서 구성한 Skip AutoEncoder의 공간 연산을 2D에서 1D로 바꿔 실행했다. 입력 [2,1,256]에 대해 [2,2,256]을 얻었다. SE 하나뿐 아니라 Encoder, Upsampling, Decoder의 연결 관계가 유지되는 사례다. 단, 모듈 교체가 임의의 forward에 있는 축 인덱스까지 변환하는 것은 아니다.

![같은 Skip 구조를 갖는 영상과 신호 AutoEncoder의 해상도 비교](/diagrams/zae-engine/transfer.svg)

**[Figure 4]** — 배치 축은 생략했다. 영상의 두 공간축이 신호의 길이 축으로 바뀌어도 같은 단계끼리 연결된다.

구조 변환과 가중치 이전은 별개의 문제다. 1D 커널을 2D 커널의 가운데 행에 놓을지, 여러 행에 나누어 배치할지는 원하는 응답에 따라 달라진다. 축마다 물리적 간격이 다른 데이터에서도 커널 크기를 어떻게 선택할지 별도로 정의해야 한다. 차원 변환은 지원되는 모듈의 구조를 재사용하는 수단이지 모든 모델의 수치적 동등성을 보장하는 수단은 아니다.

데이터와 모델의 구성이 달라져도 학습 루프의 상당 부분은 반복된다. 다음 편에서는 그 실행 경계를 분리한다.

[DimConverter](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/converter/dim_converter.py) · [실험 자료](https://github.com/zae-park/zae-park.github.io/tree/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series)
