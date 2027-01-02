---
title: "zae-engine: 학습 실험을 위한 Trainer의 추상화"
translation_key: zae-engine-trainer
date: 2026-12-21 12:05:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 5
mathjax: true
summary: "분류와 복원 실험을 비교하며 train_step과 test_step의 추상화 경계를 설명한다"
---

지금까지 ECG의 원본 기록을 일정 길이의 창으로 구성하고, CNN 블록을 조립하며 영상용 복원 모델을 시간축에 맞게 변환하는 과정을 살펴봤다. 이제 모델을 학습해야 한다. 예를 들어 길이 512의 창 12개를 [12,1,512]로 전달할 때 분류기는 창마다 클래스 점수를, 복원기는 원래 신호와 비교할 출력을 계산한다. 각각의 모델을 준비했으니 그 다음에는 무엇이 달라질까? 모델의 출력뿐 아니라 목적함수도 다르다면 학습 코드까지 새로 작성해야 할까?

분류 연구를 진행한다면 모델의 출력과 Class를 비교하여 손실을 계산하면 된다. 복원 연구에서는 입력과 출력 모두 신호일 수 있고 서로 다른 잡음을 추가한 두 신호를 같은 모델에 전달해 출력 사이의 관계를 학습할 수도 있다. 이때 Gradient를 초기화하고 계산된 손실로 역전파를 수행한 뒤 파라미터를 갱신하는 과정까지 달라지는 것은 아니다.

zae-engine의 Trainer에서는 두 연구에서 공통으로 이용할 수 있는 부분을 기본 클래스에 두고 연구자에게 추상 메서드를 구현하도록 한다. 그런데 학습 루프를 공통화한다는 사실보다 더 중요한 것은 어떤 메서드를 추상화하느냐이다. 자유롭게 실험할 수 있도록 하면서 장치 이동과 평가, 여러 갱신 정책을 공유하려면 어느 부분을 연구별로 작성해야 하는지 살펴보자.

## 학습 루프에서 분리할 계산

함수 내부에서 모든 학습 과정을 작성하는 것이 복잡한 목적함수를 구현할 때에는 오히려 편하다. 학습에 필요한 입력을 꺼내는 순간부터 마지막 손실을 구할 때까지 한 번에 읽을 수 있고, 필요한 경우 모델을 여러 번 호출할 수도 있다.

예를 들어 ECG 박동 분류 실험과 Denoising 실험을 각각 작성한다고 가정하자. 복원 실험에서는 깨끗한 신호 하나에 서로 다른 잡음을 추가한 a, b를 만든 뒤, a에서 복원한 u가 깨끗한 신호와 유사하면서 b에서 복원한 v와도 유사하도록 학습하고 싶다. 이 예에서는 두 예측의 일관성 손실에 0.25의 가중치를 준다. 어떤 잡음을 추가했는가와 같은 데이터 조건은 생략하고 배치가 이미 준비됐다고 하자.

먼저 학습만 직접 작성해 보자. 각 함수에 해당 모델과 그 파라미터를 관리하는 옵티마이저를 넘긴다. 첫 편의 CollateBase는 `x`, `y`, 보조 필드가 담긴 사전을 반환했는데, 이 예에서는 두 실험의 차이를 읽기 쉽도록 필요한 값만 골라 Tuple로 전달한다고 가정한다. 입력은 이미 모델과 같은 장치에 있다.

```python
import torch.nn.functional as F

def classify(model, opt, loader, record):
    model.train()
    for x, label in loader:
        opt.zero_grad()
        scores = model(x)
        loss = F.cross_entropy(scores, label)
        loss.backward()
        opt.step()
        record(loss.item())

def restore(model, opt, loader, record):
    model.train()
    for a, b, clean in loader:
        opt.zero_grad()
        u, v = model(a), model(b)
        fit = F.mse_loss(u, clean)
        agree = F.mse_loss(u, v)
        loss = fit + 0.25 * agree
        loss.backward()
        opt.step()
        record(loss.item())
```

두 함수에 기울기 크기를 제한하는 코드를 넣어 보면 중복의 비용이 드러난다. 두 곳 모두 역전파 직후, 갱신 직전에 끼워 넣어야 한다. 반면 복원에서 두 번째 예측을 없애려면 배치를 푸는 줄과 모델 호출, 손실 계산까지 한꺼번에 바뀐다. 이 세 줄 사이에 공통 루프가 알아야 할 값이 있을까.

루프가 `loss_fn(model(x), target)`을 호출한다면 분류의 교차 엔트로피(CE)를 구하기에는 충분하다. 복원에서는 두 번째 입력도 모델도 이 인자 목록에 없다. 손실 함수가 모델을 참조하고 추가 입력을 받도록 만들면 두 번째 예측도 가능하다. 다만 첫 호출은 루프에서, 둘째 호출은 손실 함수에서 찾아야 한다. 평가에서 둘째 호출을 생략할 때 어느 쪽이 입력을 골라야 할지도 정해야 한다.

`forward(batch)`와 `compute_loss(outputs, batch)`를 따로 두면 예측을 고정하고 손실만 교체하기 좋다. 그 대신 분류의 점수 한 개, 학습의 `(u, v)`, 검증의 `u`를 두 메서드가 같은 규칙으로 해석해야 한다. 여기서는 두 예측을 함께 쓰는 곳이 일관성 오차를 구하는 한 줄뿐이다. 그 줄까지 한 메서드에 넣으면 밖으로 넘길 공통값은 미분할 손실 하나로 좁혀진다.

## 배치 단위의 계산 계약

위의 두 가지 목적함수를 구현하는 데 필요한 공통값은 최종 Loss다. 그런데 추상 메서드가 손실만 반환하면 복원 연구에서 기록하고 싶은 개별 손실의 값을 어떻게 얻을까? 복원 오차가 줄어든 반면 일관성 오차가 커졌다거나 하더라도 가중 평균된 최종 Loss에서는 그 차이가 드러나지 않을 수 있다.

따라서 Trainer에서는 `train_step`이 배치 전체를 받아 연구에 필요한 Forward와 목적함수를 구성하고 결과를 사전으로 반환하도록 했다. 여기에서 필수적인 값은 실제로 역전파할 Tensor인 `loss`이고, 그 외의 값은 실험에서 기록할 목적으로 함께 반환할 수 있다. 여러 항을 같은 비중으로 합치는 것이 아니라 연구자가 조합을 정의하고 공통 루프에는 이미 미분할 수 있는 값 하나를 전달하는 것이다.

그렇다고 추상 메서드의 범위를 더 넓혀 Optimizer 갱신까지 포함시키는 것이 좋은 것은 아니다. 연구자가 매번 `zero_grad`, `backward`, `step`을 작성해야 한다면 위에서 보았던 두 루프의 중복 문제가 그대로 남는다. Gradient Clipping이나 Mixed Precision 같은 갱신 정책을 바꿀 때에도 연구별 Step을 수정해야 한다. 따라서 공통 루프는 손실이 어떻게 구성되는지는 몰라도 되지만, 그 손실을 이용해 언제 갱신할지는 알고 있어야 한다.

평가 쪽도 비슷한 질문이 생긴다. 학습 중에는 두 잡음 신호를 비교하지만 실제 사용 상황에서 잡음 신호 하나만 존재한다면, 학습 계산 전체를 평가에도 적용할 이유가 없다. 입력 자체가 달라지거나 학습에만 사용하는 제약 항을 제거해야 할 수 있다. 그래서 평가를 단순히 학습에서 역전파만 빼는 것으로 고정하지 않고 `test_step`이라는 두 번째 추상 메서드를 제공한다.

이 두 메서드는 배치 하나에 대한 연구별 계산을 담당한다. 그렇다면 Epoch를 실행하고 평가를 반복하는 쪽은 어디에 있을까? `run`이 여러 Epoch와 학습/평가의 전환을 관리하고, `run_epoch`가 DataLoader를 순회하며, `run_batch`가 현재 Mode에 맞는 Step을 선택한다. Figure 1은 이 호출 구조를 나타낸다. 같은 목적함수를 이용하는지 여부와 학습 상태를 누가 관리하는지는 별개의 질문인 셈이다.

![선택적 검증이 있는 실행 계층과 no_grad 안에서 실행되는 test_step](/diagrams/zae-engine/trainer-hierarchy.svg)

**[Figure 1]** — 학습과 평가는 배치마다 결과를 기록한다. 학습 에포크마다 검증이 있으면 검증까지 마친 뒤 한 번 비교한다.

`Trainer`의 두 추상 메서드에는 배치 전체가 들어간다. 분류에서는 평가도 같은 두 값을 받으므로 위임할 수 있다. 복원에서는 실제 사용 시점에 잡음 신호가 하나뿐이라고 가정했다. 검증 배치를 그대로 `train_step`에 넘기면 세 변수를 채우기도 전에 실패한다.

```python
import torch
from torch import nn
import torch.nn.functional as F
from zae_engine.trainer._trainer import Trainer

class Classify(Trainer):
    def train_step(self, batch):
        x, label = batch
        return {"loss": F.cross_entropy(self.model(x), label)}

    def test_step(self, batch):
        return self.train_step(batch)

class Restore(Trainer):
    def train_step(self, batch):
        a, b, clean = batch
        u, v = self.model(a), self.model(b)
        fit = F.mse_loss(u, clean)
        agree = F.mse_loss(u, v)
        return {"loss": fit + 0.25 * agree, "fit": fit, "agree": agree}

    def test_step(self, batch):
        a, clean = batch
        return {"loss": F.mse_loss(self.model(a), clean)}
```

![분류와 복원 실험의 모델 호출과 반환 사전 처리](/diagrams/zae-engine/trainer.svg)

**[Figure 2]** — 분류는 모델을 한 번, 복원은 두 번 호출한다. 선택한 실험의 반환 사전에서 loss로 역전파하고 사전 전체를 기록한다.

Figure 2의 두 분기에서 연구자가 구현하는 부분은 모델 호출 횟수까지 자유롭게 결정하지만, 그 뒤의 공통 계산에는 같은 형태의 결과가 전달된다. 분류 Step은 loss 하나, 복원 Step은 loss와 fit, agree를 반환한다. 공통 루프는 뒤 두 개의 의미나 가중치를 알아야 할 필요가 없다. 앞의 전처리 예처럼 배치가 사전이라면 Step에서 `batch["x"]`, `batch["y"]`를 꺼내고, 필요할 경우 기록 및 창 축을 모델 입력에 맞게 재배열하면 된다. 가령 [2,6,512] 형태의 x를 [12,1,512]로 바꾸는 방법은 분할 연구와 복원 연구에서 달라질 수 있는 Label 처리와 함께 Step 또는 데이터 준비 단계에 둘 수 있다. VAE라면 모델 호출에서 복원값, 평균, 로그 분산을 받은 후 복원 오차에 KL 항을 더해 같은 `loss` 필드로 반환할 수도 있다. 모델의 입출력이나 배치 구성 방식이 달라져도 그 의미를 해석하는 곳은 연구별 Step이고, Trainer는 반환된 손실을 이용한다.

실제 `run_batch`에서는 먼저 배치의 Tuple 원소 또는 사전의 값을 모델이 사용하는 장치로 옮긴다. 학습 모드라면 모델을 `train()`으로 전환하고 Gradient를 초기화한 뒤 구현된 `train_step`을 호출한다. 반환된 사전에서 `loss`를 조회하여 `backward()`를 호출한다. 설정에 따라 Gradient의 크기를 제한한 다음 Optimizer를 한 번 갱신한다. 만약 `fit`과 `agree`만 반환하면 역전파할 키가 존재하지 않는다. `loss.item()`을 반환하는 경우에도 Python 숫자만 남고 계산 그래프가 끊어져 역전파할 수 없다.

개별 손실을 Tensor 그대로 반환하면 공통 `logging`에서 계산 그래프를 분리하고 CPU로 옮긴 값을 기록한다. 이와 같이 모델 갱신에 사용하는 값과 관찰을 위해 보관하는 값을 명확하게 구분할 수 있다. 그렇다면 두 개의 예측을 포함하는 목적함수를 반환했을 때 실제로 어느 경로까지 역전파가 이루어지는 것일까? Training Step에서 복잡한 목적함수를 작성할 수 있다는 말은 하나의 손실 Tensor가 그 안에서 사용한 여러 모델 호출의 계산 그래프를 포함할 수 있다는 뜻이다.

평가에서는 `model.eval()`을 적용하고 `torch.no_grad()` 안에서 구현된 `test_step`을 실행한다. 평가의 결과도 기록하지만 Optimizer 갱신은 수행하지 않는다. 따라서 진행 횟수와 파라미터 갱신 횟수를 항상 같은 값으로 간주해서도 안 된다. 이제 아주 작은 모델을 이용하면 위 차이를 추적할 수 있다.

두 예측 모두 기울기에 기여하는지 가중치 하나로 확인해 보자. 아래 예제에서 복원기는 모든 위치에 같은 수를 곱한다.

```python
def make(cls, model, **options):
    opt = torch.optim.SGD(model.parameters(), lr=0.1)
    sched = torch.optim.lr_scheduler.StepLR(opt, 1)
    return cls(model, torch.device("cpu"), "train", opt, sched,
               log_bar=False, **options)

head = nn.Linear(10, 2, bias=False)
nn.init.zeros_(head.weight)
c = make(Classify, head)
c.run_batch((torch.ones(32, 10), torch.zeros(32, dtype=torch.long)))
print(round(c.log_train["loss"][0].item(), 6))

scale = nn.Conv1d(1, 1, 1, bias=False)
nn.init.ones_(scale.weight)
r = make(Restore, scale)
a = torch.ones(32, 1, 256)
clean = torch.zeros_like(a)
r.run_batch((a, -a, clean))
print([r.log_train[k][0].item() for k in ("fit", "agree", "loss")])
r.toggle("test")
r.run_batch((a, clean))
print(round(scale.weight.item(), 2), round(r.log_test["loss"][0].item(), 2))
```

분류기는 [32, 10]을 [32, 2]로 바꾼다. 점수가 모두 0이라 정답 확률은 1/2, 첫 출력은 `0.693147`이다. 복원기는 [32, 1, 256]의 모든 위치에서 1과 −1을 예측한다. 원본 0에 대한 평균 제곱 오차는 1, 두 예측 사이의 오차는 4다. 기록은 `[1.0, 4.0, 2.0]`이 된다.

가중치를 $w$라 두면 두 경로가 같은 파라미터로 돌아온다.

$$
L(w) = w^2 + 0.25(w - (-w))^2 = 2w^2
$$

$w=1$에서 기울기는 4다. 학습률 0.1로 한 번 갱신한 뒤 검증하면 `0.6 0.36`이 찍힌다. 만약 `v`만 `detach()`했다면 같은 손실 2를 기록해도 일관성 항에서 한 경로의 기울기가 빠져 전체 기울기는 3, 새 가중치는 0.7이다. **로그에 같은 손실이 남는 것과 같은 실험을 한 것은 다르다.**

| 두 번째 예측 | 손실 | 기울기 | 갱신 후 가중치 |
|---|---:|---:|---:|
| 계산 그래프 유지 | 2 | 4 | 0.6 |
| `v.detach()` | 2 | 3 | 0.7 |

이 예제는 학습이 성공적으로 수렴했다는 증거가 아니라, 두 번의 Forward를 호출한 연구 코드가 같은 파라미터로 Gradient를 전달한다는 것을 보여 주는 실험이다. 두 모델의 계산을 Trainer에 하나씩 등록할 필요도 없고 fit과 agree를 어떤 방식으로 합치는지 기본 클래스에 알려 줄 필요도 없다. Loss를 만들 때 어떤 Tensor를 계산 그래프에 연결하느냐만 연구자의 책임이다.

다만 이 계약에서 벗어나는 연구도 있다. 예컨대 Generator와 Discriminator를 번갈아 학습하는 경우에는 하나의 Loss를 구성해 하나의 Optimizer를 실행하는 흐름으로는 충분하지 않다. Gradient Accumulation을 적용해 네 배치의 기울기를 모은 뒤 한 번 갱신하려면 기본 구현처럼 모든 배치 시작 시 Gradient를 지우는 것도 적절하지 않다. 이러한 연구에서는 `train_step` 내부에서 억지로 갱신 코드를 추가하면 기본 갱신까지 실행될 수 있으므로 `run_batch`와 갱신 경계를 별도로 재정의해야 한다.

즉 추상 메서드의 개수가 적다고 해서 모든 연구가 동일한 규모의 변경만으로 해결되는 것은 아니다. 일반적인 한 번의 목적함수 구성과 한 번의 갱신을 사용하는 실험에서는 연구별 계산에 집중할 수 있고, 갱신 자체가 연구 내용인 경우에는 그 위 단계까지 변경할 수 있는 경계를 남긴 것이다.

## 저장할 모델을 고르는 시점

앞의 예제에서 복원 모델의 학습 손실은 2였고, 한 번 갱신한 후에 평가 손실은 0.36이었다. 두 수치를 보면 모델의 손실이 크게 줄어든 것처럼 느껴지지만 학습 손실에는 일관성 항까지 포함되어 있고 평가 손실에는 깨끗한 신호에 대한 오차만 포함되어 있다. 같은 이름의 loss라고 해서 반드시 같은 값과 같은 의미로 해석할 수 있는 것은 아니다.

실제로 평가하면서 모델의 동작도 달라진다. Dropout은 평가에서 무작위로 일부 Feature를 제거하지 않고, Batch Normalization은 학습 시와 다른 통계를 이용할 수 있다. 이를 제어하는 `model.eval()`과 Gradient 계산을 하지 않도록 하는 `no_grad()`는 서로 다른 기능이다. 평가에서도 Dropout을 의도적으로 이용하는 연구라면 그 실행 모드를 별도로 설정해야 한다. 기본 Trainer는 일반적인 검증 과정을 공유하는 것이지 모든 실험의 평가 방법을 결정하지 않는다.

한 배치에서 손실이 감소했다고 해서 다음에 그 모델을 선택할 수는 없다. 복원 모델의 성능을 알고 싶다면 검증 데이터 전체를 대상으로 같은 목적의 지표를 계산하고 이전 모델과 비교해야 한다. 그래서 `run_epoch`에서는 실행할 Epoch의 로그를 초기화하고 배치마다 손실을 기록하며, `run`에서는 학습 Epoch가 끝난 뒤 검증 로더가 있다면 평가 모드로 전환해 검증을 수행한다. 이때 배치에서 기록해 둔 값들을 이용해 Epoch의 지표를 집계할 수 있지만, 학습의 일관성 Loss와 검증의 복원 Loss처럼 정의가 다르다면 같은 그래프의 단일 수치처럼 비교해서는 안 된다. 검증이 끝나면 학습 모드로 돌아온다. 이때 스케줄러의 실행 단위도 설정에 따라 배치 또는 Epoch가 된다.

기존 구현의 `check_better`가 받는 값은 검증 배치별 loss의 평균이며, 검증 로더가 없다면 학습 기록을 이용한다. 가령 32개 샘플의 평균 오차가 0.1인 배치와 1개 샘플의 오차가 0.9인 배치가 있다고 하자. 배치 평균을 다시 평균하면 0.5가 나오지만 전체 샘플의 평균은 (32×0.1+0.9)/33, 약 0.124다. 연구에서 비교할 지표가 어떤 집계 방식을 필요로 하는지는 별도로 결정해야 한다. 특히 불균형한 이벤트 분류처럼 손실이 낮은 모델과 원하는 검출 지표가 좋은 모델이 항상 일치하지 않는 경우도 있다.

이처럼 기본 Trainer는 정해진 시점에 계산을 호출하고 결과를 모아 모델을 비교한다. 그런데 개발 중에는 Loss만 확인하면 충분했던 실험을 서버에서 수십 Epoch씩 실행한다면 좋은 모델이 나온 시점에 파일을 저장하고, 학습을 중단했다가 이어가고 싶을 것이다. 이 작업 때문에 이미 작성한 분류나 복원 Step을 수정할 필요는 없다. 좋은 모델을 판단하는 `check_better`와 배치 결과를 기록하는 `logging`이 분리되어 있으니, 이 지점들을 이용해 새로운 기능을 추가할 수 있을지 생각해 보자.

[Trainer 구현](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/_trainer.py) / [실험 자료](https://github.com/zae-park/zae-park.github.io/tree/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series)
