---
title: "zae-engine: 모듈의 계산 구조를 유지하는 차원 변환"
translation_key: zae-engine-dimension-converter
date: 2026-12-21 12:01:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 4
mathjax: true
summary: "모듈 경로와 계산 구조를 유지하며 공간 차원에 의존하는 연산을 교체한다."
---

앞에서 영상용 CNN의 블록에 SE Attention을 추가하고, 같은 CNN 조립 구조로 Skip AutoEncoder도 구성했다. 이제 이 아이디어를 ECG 분류와 복원에 이용하고 싶다고 가정해 보자. 32×32 영상에서는 높이와 너비를 줄였다가 복원했지만, 길이 512인 ECG에서는 시간축을 줄였다가 다시 늘려야 한다. 두 경우 모두 깊은 Feature와 중간 Feature를 연결한다는 아이디어는 같고, 채널별로 어떤 특징이 중요한지 알아내는 SE도 동일한 원리를 이용할 수 있다.

그런데 PyTorch의 영상용 합성곱에 [B,C,L] 형태의 신호를 전달할 수는 없다. 영상에는 높이와 너비가 있고 ECG에는 시간축 하나가 있기 때문이다. 모델을 설계할 때 공간축의 개수가 다른 경우마다 별도 클래스를 제공해야 할까? 이번 글에서는 zae-engine의 `DimConverter`가 기존 모델의 구조를 활용해 이 문제를 어떻게 다루는지 살펴본다.

## 공간축은 달라도 동일한 계산 구조

먼저 신호용 SE(Squeeze-and-Excitation)를 생각해 보자. 한 ECG 입력으로부터 합성곱을 거쳐 64채널의 Feature를 얻었다면, 신호의 모든 시점에서 64종류의 특징을 관찰할 수 있다. 모델은 각 채널의 전체적인 활성화 정보를 이용해 그 채널을 어느 정도 강조할 것인지 결정한다. 영상도 높이와 너비에 펼쳐져 있을 뿐 채널별 계수를 구하고 처음의 Feature에 곱한다는 점은 동일하다.

신호용 SE에서는 Conv1d와 AdaptiveAvgPool1d를, 영상용 SE에서는 Conv2d와 AdaptiveAvgPool2d를 사용하면 된다. 가장 명확한 구현 방식은 두 클래스를 독립적으로 작성하는 것이다. 각 차원에 특화된 Kernel이나 평균 정책을 직접 적어 둘 수도 있다. 하지만 SE의 내부 계산식을 변경할 때 둘을 함께 수정해야 한다. 예를 들어 채널 계수를 곱하고 원본을 다시 더하는 실험을 신호용 클래스에만 적용하면 두 클래스는 이름만 유사할 뿐 더 이상 같은 구조가 아니다.

여기서는 차원에 따라 달라지는 연산과 변하지 않는 계산 구조를 분리하고 싶다. 우선 실제 Forward에서 이 두 종류의 코드를 찾아보자.

[SE1d의 실제 코드](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py)에서 입력 `x`는 두 번 등장한다.

```python
def channel_wise(self, x):
    vec = self.relu(self.fc(self.pool(x)))
    vec = self.sigmoid(self.fc2(vec))
    return vec

def forward(self, x):
    return x * self.channel_wise(x)
```

위의 `channel_wise`에는 풀링, 합성곱, 활성화 과정이 나타나지만 `forward`에서 주목해야 할 것은 마지막 곱셈이다. x는 계수를 만드는 경로에도 이용되고, 그 계수를 적용할 대상이기도 하다. 차원을 변경할 때 모든 층을 그저 순서대로 나열하면 계수를 얻는 부분까지는 실행할 수 있겠지만 이 곱셈이 사라질 것이다.

클래스를 처음 작성한다면 생성자에서 차원에 맞는 모듈을 선택하도록 만드는 방법도 있다. 예컨대 팩토리를 받아 `self.pool`에는 해당 차원의 Adaptive Pooling을, self.fc에는 Conv1d 또는 Conv2d를 생성하면 된다. 이렇게 하면 Forward는 한 벌만 작성하고 비대칭 Kernel이나 Padding도 생성 시점에 선택할 수 있다. 새로 개발하는 모델에서는 가장 명시적인 방법 중 하나다.

그런데 입력으로 이미 완성된 모델을 받는 상황이라면 어떻게 될까? SE뿐 아니라 여러 Residual 블록과 Decoder 내부의 합성곱까지 같은 방식으로 변경하고 싶다면, 각 클래스가 차원 설정을 받아 자신의 자식 클래스에 전달하도록 생성자를 수정해야 한다. 기존에 이용한 모델이나 블록이 이런 생성 방식을 지원하지 않는 경우에는 Factory를 도입하는 것 자체가 큰 변경이 된다.

`DimConverter`는 모델의 조립이 끝난 뒤에 해당 문제를 해결하고자 한다. **Forward의 계산 방식은 그대로 두고, 공간축 수에 의존하는 자식 모듈만 같은 이름으로 교체한다.** 그 결과 기존 모듈에서 어떤 것이 교체할 대상인지 찾아야 하는 문제가 남는다.

## 이름이 그대로라서 이어지는 계산

PyTorch 모듈에는 자신에게 등록된 자식들을 조회할 수 있는 `named_modules()`가 있다. Encoder의 Stage 안에 Block이 있고 그 아래에 conv1이 있다면 중첩 경로를 이용해 어느 위치에 있는 모듈인지 구분할 수 있다. 이 구조는 파라미터 관리나 장치 이동에 필요한 모듈 트리이지 반드시 실제 실행 순서를 나타내는 것은 아니다. 예를 들어 앞의 SE처럼 원래 입력이 두 경로에 동시에 사용되는 경우나 Residual처럼 결과를 더하는 경우에는 등록된 층을 일렬로 연결해서 같은 계산을 재현할 수 없다.

그럼 트리 자체에서 Conv1d를 발견하면 그 자리에 Conv2d를 넣고, AdaptiveAvgPool1d를 찾아 같은 이름의 2차원 풀링으로 바꾸면 되지 않을까? 바깥의 Forward가 `self.pool(x)`를 호출할 때 이전과 똑같은 경로를 참조할 것이기 때문이다. 이를 위해서는 기존 모듈의 채널 수, Kernel 크기, Stride 등의 생성 인자 중 대상의 생성자에서도 사용할 값들을 알아내야 한다.

기존 코드에서는 모듈 경로를 저장하고, 변환 가능한 타입의 대응표를 이용한다. 아래 예는 독립적인 SE 하나를 변환한 후 원본과 새 모델에서 같은 경로에 어떤 모듈이 남아 있는지 확인하는 코드다. 신호 클래스 전체가 다른 클래스 이름으로 변경되는 것이 아님에 주의하자.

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

이 그림의 중요한 정보는 새 모델에서도 pool, fc, fc2라는 이름이 유지된다는 것이다. 실제 모델의 Forward가 해당 경로를 호출하기 때문에 내부 모듈의 타입을 바꾸어도 계산의 연결 자체는 유지된다. 반대로 ReLU와 Sigmoid처럼 공간축의 개수가 달라져도 그대로 사용할 수 있는 모듈을 교체할 이유는 없다.

그럼 실제로 두 입력이 같은 의미로 처리되는지 확인해 보자. 신호의 길이를 128, 영상의 높이와 너비를 56으로 정하고 둘 다 64채널이라 가정한다. 채널별 계수를 만드는 과정에서는 공간상의 모든 위치를 요약하며, 이후 그 계수를 원래 입력에 곱해야 한다. 따라서 출력 Tensor의 크기뿐 아니라 계수의 크기도 확인해야 한다.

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

지금까지의 계산은 평균을 내는 부분이 Adaptive Pooling 모듈로 등록되어 있어서 가능했다. 하지만 모델을 항상 이렇게 작성하는 것은 아니다. 예를 들어 원래 신호용 Forward에서 `x.mean(dim=2, keepdim=True)`를 호출했다면 트리에서 별도로 발견할 Pooling 객체가 없다. Conv1d만 Conv2d로 바꾸더라도 그 코드가 영상의 공간축 모두를 평균하지는 않는다.

더 까다로운 점은 잘못된 연산을 해도 모델이 실행될 수 있다는 것이다. 영상에서 높이만 평균하면 열마다 값이 남지만 Broadcasting의 조건은 여전히 만족할 수 있다. 채널 하나의 3×3 행렬을 직접 계산해 보면 이 차이를 확인할 수 있다.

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

위 예제를 통해 차원 변환에서 무엇을 확인해야 하는지 알 수 있다. 첫째, 같은 경로에 원하는 타입의 모듈이 생성되는가. 둘째, 입력과 출력이 맞는가. 셋째, 출력의 크기가 같더라도 그 안에서 계산하는 의미가 유지되는가이다. 마지막 조건은 예시 입력에 대한 중간값을 관찰해야 비교할 수 있다.

앞 편에서 사용한 Skip AutoEncoder로 범위를 넓혀 보자. 영상의 Encoder에서는 Conv2d와 MaxPool2d로 각 Stage에 해당하는 특징을 구성하고 Decoder에서는 ConvTranspose2d를 사용한다. 신호에 같은 구조를 적용할 경우 이 연산들은 각각 1차원 버전으로 바뀌어야 한다. 반면 Encoder에서 수집한 Feature를 역순으로 꺼내고, Decoder의 같은 해상도에 있는 값과 채널 방향으로 연결하는 과정은 시간축 하나를 가지는 신호에서도 그대로 사용할 수 있다.

입력 [2,1,256]으로 변환한 모델을 실행한 기존 실험에서는 출력 [2,2,256]을 얻었다. 영상의 Skip 구조를 시간축으로 옮겼을 때 길이는 네 차례의 축소로 256, 128, 64, 32, 16을 거치고 다시 반대 순서로 확대된다. 같은 위치에 있는 Encoder와 Decoder Feature는 채널 축을 제외한 공간 크기가 같아야 한다. 이 구성에서는 그 관계가 유지됐다. 실제 복원 성능을 비교한 것은 아니다.

![같은 Skip 구조를 갖는 영상과 신호 AutoEncoder의 해상도 비교](/diagrams/zae-engine/transfer.svg)

**[Figure 4]** — 배치 축은 생략했다. 영상의 두 공간축이 신호의 길이 축으로 바뀌어도 같은 단계끼리 연결된다.

Figure 4를 보면 공간 해상도의 표기는 바뀌었지만 깊게 내려간 Feature를 다시 확대하고 중간 해상도에서 결합하는 연결은 유지된 것을 볼 수 있다. 다만 이 결과를 근거로 모든 2차원 모델을 동일한 의미의 1차원 모델로 변환할 수 있다고 결론 내리기는 어렵다.

왜냐하면 차원마다 독립적인 설정이 있을 수 있기 때문이다. 예를 들어 영상의 Kernel 크기가 (3,5)라면 1차원 변환에서 어느 쪽 크기를 선택해야 할까? 고정된 구현의 `const_getter`는 축소할 때 Tuple의 마지막 원소를 제거하고 확장할 때 첫 값을 반복한다. 따라서 (3,5)의 설정을 (3,)으로 바꿀 수 있지만 이것이 모든 연구에서 적절한 시간 범위를 의미하는 것은 아니다. 타입 대응표에 포함되지 않는 연산이나 Forward에서 직접 작성한 고정 축 연산도 별도로 변경해야 한다. 또한 생성자의 모든 옵션을 그대로 넘기는 것이 아니라 `__constants__` 중 대상 생성자에서 읽을 수 있는 항목을 이용하므로 비기본 옵션은 명시적으로 확인할 필요가 있다.

가중치 이전 역시 별개의 문제다. 2차원에서 학습한 3×3 Kernel은 공간의 서로 다른 아홉 위치를 관찰한다. 이를 길이 3의 시간 Kernel에 어떻게 대응할지는 학습된 값의 의미와 이용하는 데이터에 따라 다르다. 현재 변환 코드는 대응하는 새 모듈을 생성하고 모델 복사본의 해당 위치에 넣지만, 교체된 모듈의 가중치를 변환해 복원하지 않는다. 따라서 구조 변경 후에 가중치를 다시 학습하는 실험과 전이 학습을 하는 실험은 구분해야 한다.

실제 신호에서는 Sampling Rate도 중요하다. 길이 3 Kernel은 250 Hz 신호에서 3개의 측정값(샘플 간격 4ms)을 처리하지만 1000 Hz 신호에서는 같은 세 값이 1ms 간격으로 놓여 있다. Dilation이 1이라고 가정하면 첫 샘플과 마지막 샘플 사이의 시간은 각각 8ms와 2ms다. 영상에서 사용했던 공간적 범위를 시간축으로 변경할 때 어떤 현상을 함께 관찰할 것인지는 연구자가 판단해야 한다. 차원 변환의 목적은 그런 판단을 자동화하는 것이 아니라, 판단에 맞춰 기존 모델의 계산 구조를 다시 사용할 수 있도록 하는 것이다.

따라서 영상용 AutoEncoder를 신호용으로 바꾸는 연구라면 먼저 공유하려는 구조가 시간축에서도 의미가 있는지 판단하고, 변환 후에는 중간 Feature와 Kernel의 범위, 새 파라미터의 초기화 상태를 확인해야 한다. 여기까지는 모델의 출력 크기와 계산 구조가 의도와 맞는지 확인한 것이다. 실제로 잡음이 제거되는지는 아직 알 수 없다. 이제 첫 편에서 구성한 입력과 깨끗한 목표 신호를 해당 모델에 전달하여 손실을 계산하고, 새로 초기화된 파라미터를 학습해야 한다.

[DimConverter](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/converter/dim_converter.py) / [실험 자료](https://github.com/zae-park/zae-park.github.io/tree/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series)
