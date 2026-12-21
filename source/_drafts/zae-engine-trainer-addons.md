---
title: "zae-engine: 분류와 신호 복원에 같은 학습 루프 쓰기"
date: 2026-12-21 12:02:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 3
mathjax: true
summary: "두 번의 모델 호출과 두 손실을 한 번의 갱신으로 묶고, Trainer가 기록과 저장을 어느 순서로 실행하는지 따라간다."
---

분류기를 학습하던 코드에 `loss_fn(model(x), y)`가 있다. 이번에는 잡음이 낀 신호에서 깨끗한 신호를 복원하려고 한다. 정답 신호가 있고 모델도 신호 하나를 돌려준다면 교차 엔트로피를 평균 제곱 오차(MSE)로 바꾸면 된다. 여기까지는 학습 루프를 새로 설계할 이유가 없다.

그런데 같은 신호에 잡음을 두 가지로 섞어 보자. 첫 번째 복원 결과가 원본에 가까우면서, 잡음이 달라져도 두 복원 결과가 비슷했으면 한다. 이미 계산된 예측 하나와 정답만 받는 `loss_fn`에는 두 번째 예측이 없다. 모델을 한 번 더 호출하려면 **어떤 입력으로 몇 번 예측할지**까지 실험 코드가 결정해야 한다.

PyTorch 연구 프레임워크 zae-engine의 `Trainer`는 이 지점에서 한 배치의 계산을 나눈다. 실험마다 `train_step`이 입력을 풀고 예측을 조합해 손실을 돌려준다. 그 손실로 파라미터를 한 번 갱신하는 일은 `run_batch`가 맡는다.[^1]

## 두 번 예측하고 한 번 갱신하기

다음은 두 실험을 같은 방식으로 실행하기 위한 예제다. 분류에서는 10개 특성을 두 클래스의 점수로 바꾼다. 복원에서는 길이 256인 신호 두 개를 같은 모델에 통과시킨다. 두 번째 입력은 학습 중에만 쓸 수 있다고 가정했다.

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

`train_step`과 `test_step`은 둘 다 추상 메서드다. 하나라도 빠뜨리면 Python이 인스턴스 생성을 막는다. 분류처럼 계산이 같으면 명시적으로 위임할 수 있다. 복원에서 똑같이 위임하면 평가 배치의 두 항목을 세 변수에 풀다가 실패한다. 평가에서는 두 번째 입력 없이 실제로 복원할 신호의 오차만 계산하면 된다.

### 손실을 더하는 위치가 바꾸는 것

아래 코드를 이어서 실행해 보자. 숫자를 손으로도 확인할 수 있도록 가중치를 직접 정했다. 두 실험 모두 CPU에서 확률적 경사 하강법(SGD)을 한 번만 적용한다.

```python
def make(cls, model):
    opt = torch.optim.SGD(model.parameters(), lr=0.1)
    sched = torch.optim.lr_scheduler.StepLR(opt, 1)
    return cls(model, torch.device("cpu"), "train", opt, sched,
               log_bar=False)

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

분류기의 출력은 [32, 2]이고 두 점수가 모두 0이라 정답 확률은 1/2이다. 첫 줄에는 `0.693147`이 찍힌다. 복원 모델은 원소마다 가중치 하나를 곱한다. 처음에는 8,192개 위치에서 각각 1과 −1을 예측한다. 원본 0과의 차이를 제곱한 평균은 1, 두 예측끼리의 차이를 제곱한 평균은 4다. 두 번째 줄은 `[1.0, 4.0, 2.0]`이다.

가중치를 $w$라고 쓰면 이 배치에서 최적화하는 식은 다음과 같다.

$$
L(w) = w^2 + 0.25(w - (-w))^2 = 2w^2
$$

$w=1$에서 기울기는 4다. 학습률 0.1로 한 번 갱신하면 0.6이 된다. 평가에서는 첫 항만 남으므로 마지막 줄은 `0.6 0.36`이다. 학습 손실과 평가 손실의 차이에는 목적 함수가 달라진 효과도 들어 있다. 두 수만 놓고 일반화 성능을 비교할 수는 없다.

![복원 예제에서 Trainer가 두 번의 예측을 한 번의 갱신으로 묶는 과정](/diagrams/zae-engine/trainer.svg)

**Figure 1.** — 파란 영역은 실험에서 정의한 계산이다. 학습에서는 두 손실을 더해 역전파하고 평가에서는 원본과의 오차만 기록한다.

## 배치에서 끝나는 일과 한 바퀴 돌아야 아는 일

`run_batch`는 배치를 장치로 옮긴 뒤 학습 모드에서 `model.train()`과 `zero_grad()`를 호출한다. 반환된 사전에서 `loss`만 꺼내 `backward()`를 호출하고, 설정에 따라 기울기 크기를 제한한 다음 `optimizer.step()`을 실행한다. `fit`과 `agree`를 따로 반환해도 세 번 역전파하지 않는다. 두 항을 별도 키로만 넘기고 `loss`를 빼면 키 조회에서 실패한다. 기록하려고 미리 `loss.item()`으로 바꿔도 역전파할 수 없다. 연결된 스칼라 텐서를 그대로 넘기면 기본 `logging`이 기록할 때 계산 그래프에서 분리한다.

평가 경로는 `model.eval()`로 드롭아웃 같은 층의 동작을 바꾸고 `torch.no_grad()` 안에서 `test_step`을 부른다. 분류 예제에서 학습 메서드를 재사용해도 가중치가 바뀌지 않는 이유다. 반대로 두 모델의 옵티마이저를 번갈아 갱신하거나 여러 배치의 기울기를 모으려면 매번 기울기를 지우는 `run_batch`부터 손봐야 한다.

`run_epoch`는 기록을 초기화하고 로더를 순회한다. 그 바깥의 `run`은 검증 로더가 있으면 평가로 전환해 한 번 더 순회한 뒤 학습 모드로 돌아온다. 이때 `check_better`에 넘기는 값은 검증 배치별 손실의 평균이다. 검증 로더가 없으면 학습 기록을 쓴다. 예를 들어 32개짜리 배치의 평균 오차가 0이고 마지막 한 개의 오차가 1이면 이 값은 0.5다. 표본별 평균 1/33으로 저장 시점을 고르려면 배치 크기를 반영해 비교하는 부분까지 바꿔야 한다.

## 상속 순서와 실제로 실행되는 메서드

매 배치의 손실은 외부에 남기고, 가장 낮은 검증 손실을 얻었을 때만 모델을 저장하고 싶다고 하자. 로그 객체를 생성자에 받아 직접 호출하는 합성 방식은 의존성이 눈에 보인다. 콜백 목록을 순회하면 기록 대상을 늘리기 쉽지만, 저장 판단에 개입하려면 그 시점에 어떤 값을 건넬지 정해 둬야 한다. 로깅과 저장을 믹스인으로 만들어 다중 상속하면 클래스 선언에서 순서를 읽을 수 있다. 조합이 실험마다 달라지면 선언할 클래스도 늘어난다.

`Trainer.add_on`은 실행할 때 클래스를 만든다. 예컨대 `Restore.add_on(StateManagerAddon, WandBLoggerAddon)`은 먼저 `Restore`를 상속한 `TrainerWithStateManager`를 만들고 그 클래스를 상속한 `WandBLogger`를 반환한다. 이때 생기는 것은 인스턴스가 아니라 새 클래스다.[^2][^3]

Python이 메서드를 찾는 순서(MRO)는 바깥 클래스부터 시작한다. 하지만 `logging`을 찾는 도중 만나는 모든 클래스에 호출이 생기지는 않는다. 아래 예제는 외부 서비스 없이 같은 원리를 확인하도록 두 확장이 모두 `logging`을 정의한 경우다.

```python
events = []

class First:
    @staticmethod
    def apply(base):
        class FirstLayer(base):
            def logging(self, step_dict):
                events.append("first")
                super().logging(step_dict)
        return FirstLayer

class Second:
    @staticmethod
    def apply(base):
        class SecondLayer(base):
            def logging(self, step_dict):
                events.append("second")
                super().logging(step_dict)
        return SecondLayer

Logged = Restore.add_on(First, Second)
t = make(Logged, nn.Conv1d(1, 1, 1))
t.run_batch((a, -a, clean))
print([cls.__name__ for cls in Logged.__mro__[:4]])
print(events, len(t.log_train["loss"]))
```

탐색 순서는 `SecondLayer → FirstLayer → Restore → Trainer`다. 실제로는 `['second', 'first'] 1`이 찍힌다. `Restore`에는 자체 `logging`이 없어 `FirstLayer`의 `super()`가 곧바로 `Trainer.logging`에 도달한다. 바깥 메서드에서 `super()`를 빼면 기본 기록까지 사라진다.

![메서드 탐색 순서에서 logging과 check_better를 실제로 구현한 클래스](/diagrams/zae-engine/addons.svg)

**Figure 2.** — 저장과 로깅을 결합한 경우다. 왼쪽은 탐색 순서이고 오른쪽 두 열의 번호는 각 메서드가 호출되는 순서다.

실제 `WandBLogger.logging`은 먼저 기본 기록을 마친 뒤 설정된 외부 로거에 보낸다. `check_better`는 `TrainerWithStateManager`가 받아 기본 비교를 호출한다. 이전 최저값이 0.42라면 0.35에서 모델과 옵티마이저, 스케줄러 상태를 저장하고 같은 0.35가 다시 나오면 건너뛴다. 이 경로는 소스에서 확인했다. 위 예제는 원격 전송이나 파일 복구를 실행하지 않는다.

두 기능이 서로 다른 메서드를 다뤄도 생성자 인자가 겹칠 수 있다. 예를 들어 WandB와 Neptune 확장은 둘 다 `kwargs.pop("web_logger", None)`으로 설정을 꺼낸다. 바깥 클래스가 먼저 꺼내면 안쪽에는 설정이 남지 않는다. 두 곳에 같은 결과를 보내려는 경우라면 로거 하나가 두 전송 객체를 호출하도록 구성하는 편이 순서에 덜 민감하다.

[^1]: [Trainer](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/_trainer.py)
[^2]: [StateManagerAddon](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/state_manager.py)
[^3]: [Logger Add-ons](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/web_logger.py)
