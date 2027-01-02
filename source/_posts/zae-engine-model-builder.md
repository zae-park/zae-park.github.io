---
title: "zae-engine: 블록 기반 CNN 아키텍처 설계"
translation_key: zae-engine-model-builder
date: 2026-12-21 12:00:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 2
mathjax: true
summary: "CNNBase가 깊이와 출력 채널을 따로 다루는 과정을 추적하고, 블록 바깥에 SE를 붙일 때 달라지는 실험 조건을 확인한다."
---

앞 편에서는 ECG의 입력 길이와 Label을 정하고 실험마다 필요한 전처리를 조합했다. 이번에는 데이터는 그대로 두고 모델만 변경하는 연구를 생각해 보자. 새로운 합성곱 블록을 개발했다면 우선 기존 블록에 비해 성능이 좋아지는지, 모델을 깊게 만들었을 때도 같은 효과가 나타나는지 궁금할 것이다. 이때 비교하려는 블록 외의 구조까지 달라지면 실험 결과를 해석하기 어려워진다.

블록을 연결하는 원리를 먼저 확인하기 위해 이번에는 해상도와 채널 수의 변화가 잘 알려진 영상용 ResNet을 예로 든다. ECG 모델은 시간축을 처리해야 하므로 이 영상 구조를 그대로 입력에 적용하는 것은 아니다. 여기서 확인하려는 것은 블록을 반복하고 출력 폭을 연결하는 규칙이다. 이 규칙은 이후 신호 모델을 구성할 때도 이용할 수 있다.

그런데 ResNet-18과 ResNet-34, 새로운 블록을 적용한 모델까지 각각 클래스로 만든다면 비교하고 싶은 것은 블록의 연산인데 입력을 처음 가공하는 Stem, 블록을 묶는 Stage의 경계, 최종 클래스 점수를 계산하는 Head까지 각각 구현하거나 검토해야 한다. 실험이 하나 늘어나는 것 이상의 비용이 생긴다. 기존 모델을 조금만 변경한다고 생각해도 실제로는 연결할 Tensor의 크기부터 여러 곳에서 다시 확인해야 한다.

PyTorch 연구 프레임워크 zae-engine에서는 이런 변경에 대응하기 위해 `CNNBase`를 구성했다.[^1] Figure 1에 기본적인 비교 대상 세 가지를 함께 표시했다. ResNet-18과 34는 블록의 반복 수가 다르지만 각 Stage의 출력 크기는 같다. ResNet-50은 34와 같은 반복 수를 쓰더라도 Bottleneck이 출력 채널을 네 배로 확장한다. 이 차이를 모델별 코드에 직접 작성하는 대신, 블록이 알려 주는 정보를 이용해 모델을 조립하는 방법을 살펴보자.

![ResNet 18, 34, 50의 단계별 해상도와 블록 수, 채널 수](/diagrams/zae-engine/stages.svg)

**[Figure 1]** — 위는 공통 해상도, 아래 각 행은 반복 수와 출력 채널이다. 면의 크기와 장수는 도식화했다. Stem은 64채널이고 전역 풀링 후 채널 수는 S4와 같다.

## 블록의 계약과 모델 조립

가장 직접적인 구현 방법은 기존 모델의 코드를 복사해 새로운 블록을 끼워 넣는 것이다. 새 블록에 별도의 입력이 필요하거나 모델 전체에서 연산의 순서가 크게 바뀌는 경우라면 오히려 이렇게 작성하는 것이 명확하다. 그런데 반복 수만 변경한다면 Stage가 몇 개 있고 어느 위치에서 해상도가 줄어드는지까지 모델마다 선언할 이유는 없다.

그 반대의 접근으로 블록 내부에 조건문을 넣고 BasicBlock인지 Bottleneck인지 선택하도록 구현할 수도 있다. 그러나 블록은 앞으로 새로운 합성곱이나 Attention, 여러 갈래의 결합을 검증하는 실험 단위다. 새로운 블록을 제안할 때마다 공통 블록에 분기를 넣어야 한다면 연구 로직과 모델 조립 코드의 변경은 여전히 분리되지 않는다.

조립하는 코드의 관점에서 필요한 정보를 먼저 생각해 보자. 블록이 몇 개의 합성곱을 이용하는지는 다음 블록의 생성자를 호출할 때 필요한 정보가 아니다. 이전 블록이 반환할 채널 수와 공간 해상도, 그리고 현재 블록이 어떤 폭을 기준으로 구성되는지가 중요하다. 이 정보만 약속할 수 있으면 서로 다른 블록을 같은 Stage 구성 코드로 연결할 수 있다.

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

블록을 조립할 때 입력 채널과 출력 채널을 지정한다는 것은 어렵지 않다. 그런데 Stage 안에서 같은 블록을 세 번 반복하는 경우, 첫 번째 블록과 그 뒤에 오는 블록은 서로 다른 역할을 한다. Stage 2에 진입해 해상도를 절반으로 줄이고 채널을 두 배로 늘리는 구성을 생각해 보자. 첫 블록은 이전 Stage에 속한 Tensor를 받는다. 뒤에 있는 블록은 이미 새로운 해상도와 채널에 맞춰진 Tensor를 받는다.

Residual 블록은 이 차이를 두 경로에서 고려해야 한다. 주 경로가 원하는 출력으로 변환하는 동안 Shortcut은 이전 표현을 전달한다. 두 경로는 마지막에 같은 위치끼리 더해지므로 둘 중 한쪽의 크기만 바꾸면 더할 수 없다. Stage 이전과 이후의 차이를 처리하는 첫 블록에는 Projection이 필요할 수 있지만, 현재 Stage의 폭을 유지하는 후속 블록에서는 원본을 그대로 전달할 수 있다.

이러한 조건을 각 모델의 정의에 수동으로 적어 두는 대신 첫 블록을 먼저 생성하고, 그 블록의 출력 계약을 이용해 나머지를 구성하면 된다. 실제 Tensor가 어떻게 변하는지 앞의 세 ResNet 구성을 기준으로 따라가 보자.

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

이처럼 Stage의 첫 블록과 반복 블록을 구분해 두면 모델 설계의 변경을 조금 더 작은 단위에서 생각할 수 있다. ResNet-18처럼 반복 수가 [2,2,2,2]인 모델에 비해 [3,4,6,3]인 모델에는 여덟 블록이 더 존재한다. 그렇지만 Stage가 네 개라는 사실과 기준 폭의 증가는 동일하다. 더 깊은 모델을 만들려고 첫 블록의 보폭을 수정하거나 마지막 분류기를 다시 작성할 이유는 없다.

반면 BasicBlock과 Bottleneck의 차이는 반복 수만 보고 이해할 수 없다. Stage의 기준 폭이 64라고 했을 때 BasicBlock은 출력도 64이지만 Bottleneck은 출력이 256이다. 이 차이는 뒤쪽 Stage의 첫 블록뿐 아니라 마지막 분류기에 이르기까지 전달된다. `CNNBase`는 Stage를 생성할 때 블록의 `expansion`을 사용하고, 분류기의 입력 크기를 정할 때도 같은 값을 사용한다. 서로 다른 두 곳의 숫자가 하나의 약속으로부터 결정되는 셈이다.

아래에서는 세 모델을 실제로 구성하고 각 Stage를 통과할 때의 크기와 마지막 분류기의 입력을 출력한다. 같은 입력 영상과 같은 클래스 수로 시작하기 때문에 모델 조립 방식에 따른 차이를 확인할 수 있다. 이 실험에서 측정하려는 것은 정확도가 아니라 새 구성에서도 모든 블록이 서로 연결되는가이다.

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

그렇다면 기존 블록에 Attention을 추가하고 싶을 때는 어떻게 해야 할까? 여전히 모델을 통째로 복사하지 않고 두 가지 Attention 위치를 비교할 수 있다면 좋겠다. 다만 여기에선 먼저 검증할 가설을 구분할 필요가 있다. Residual의 주 경로에 Attention을 넣으면 Shortcut은 기존 표현을 그대로 전달한다. 반대로 두 경로를 합친 이후에 넣으면 블록을 통해 전달되는 모든 표현의 채널을 조절한다. 두 구조를 모두 SE를 적용한 모델이라고 부를 수는 있지만 같은 계산은 아니다.

블록의 내부를 꼭 변경할 필요가 없다면 원래 블록을 실행한 결과에 후속 연산을 붙이는 편이 단순하다. 기존 Residual 연결과 초기화 방법, 입력 채널을 다시 구현하지 않아도 되기 때문이다. 대신 주 경로만 조절하는 가설을 검증하려면 내부 Forward를 수정하거나 별도 블록으로 정의해야 한다. zae-engine에서 제공하는 `se_injection`은 앞서 정의한 여러 블록의 외부에 연산을 일관되게 추가할 때 사용한다. 어떤 위치를 의미하는지 다음 예에서 구체적으로 확인해 보자.

이번에는 채널 수를 유지하면서 이미지별로 채널의 세기를 조절해 보자. Squeeze-and-Excitation(SE)은 공간 평균으로 채널의 활성화 정도를 요약한 뒤, 이 값들로 채널마다 적용할 계수를 학습한다. [2, 64, 56, 56]에서 [2, 64, 1, 1]을 얻고, 예를 들어 축소 비율을 8로 두면 두 1×1 합성곱으로 64채널을 8로 줄였다가 복원한다. 마지막 시그모이드를 통과한 계수를 원래 Feature에 채널별로 곱한다. 이는 채널 조절의 원리를 설명한 예이며 실제 주입 설정에 따른 파라미터 수는 아래 실험에서 확인한다. 어떤 채널의 계수가 0.25라면 그 채널의 `[[2, 4], [6, 8]]`은 `[[0.5, 1], [1.5, 2]]`가 된다.[^4]

Figure 3에서처럼 기존 블록의 뒤에 SE를 붙이면 이 계수는 어느 값에 곱해질까? 본 경로가 2, Shortcut이 6인 한 위치에서 같은 계수 0.25를 써 보자. 본 경로에만 곱하면 더한 값은 6.5다. 더하고 ReLU를 거친 뒤 전체에 곱하면 2다. 전자를 실험하려면 잔차 블록 내부를 열어야 한다. 후자라면 두 블록 구현을 모두 고칠 필요가 없다.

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

여기서 알아둘 점은 `se_injection`이 별개의 모델을 만드는 함수가 아니라 원래 모델의 자식 모듈을 교체하는 함수라는 것이다. 주입 전 모델과 주입 후 모델을 변수 두 개에 저장해 비교하는 코드를 작성하면 두 변수 모두 같은 객체를 가리키게 된다. 기존 블록은 Sequential 안에 그대로 들어가므로 그 파라미터의 객체 자체는 유지되지만 체크포인트의 키에는 내부 경로를 나타내는 `.0`이 추가된다.

Optimizer도 이 변경을 자동으로 알아차리지 못한다. 이미 SGD를 만들고 나서 SE를 주입하면 기존 Optimizer가 관리하는 가중치에 SE의 새 가중치가 포함되지 않을 수 있다. 모델의 출력이 정상적으로 계산되어 손실이 줄어들더라도, 정작 추가한 Attention이 학습되지 않는 상황이 생길 수 있는 것이다. 따라서 동일한 초기 가중치에서 출발한 대조군과 실험군을 별도로 만들고, 한쪽 모델에만 필요한 연산을 삽입한 뒤 각 Optimizer를 생성하는 순서로 구성하는 편이 안전하다.

기존 CPU 실험에서 파라미터 수가 달라진 것도 이 비교에서 중요한 정보다. SE만 추가했다고 해서 다른 실험 조건이 전부 같아지는 것은 아니다. 채널 수가 큰 Bottleneck에 동일한 방식으로 계수를 만드는 연산을 붙이면 BasicBlock에 붙였을 때보다 파라미터가 더 크게 늘어날 수 있다. 어떤 모델에서 정확도가 좋아졌다면 연산 구조와 파라미터 수의 영향도 함께 고려해야 한다.

`CNNBase`를 사용하면 블록의 연산을 연구할 때는 블록을, 깊이를 연구할 때는 Stage별 반복 수를 변경하면 된다. 그래도 비교 실험에서는 파라미터 수나 연산량처럼 함께 변하는 조건을 별도로 살펴봐야 한다. 그런데 여기까지 조립한 분류기는 마지막 Stage의 Feature를 평균해 열 개 클래스 점수로 바꾸고 있었다. 첫 편의 분할이나 잡음 제거처럼 입력의 각 위치에 대응하는 출력을 만들려면 이 평균 이전의 Feature가 필요한데, 그렇다면 지금 만든 블록과 연결 규칙을 복원 모델에서도 그대로 활용할 수 있지 않을까?

[^1]: [CNNBase](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/builds/cnn.py)
[^2]: [ResNet foundations](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/foundations/resnet.py)

[^3]: [Residual blocks](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/resblock.py)

[^4]: [Attention modules](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/spatial_attention.py)
