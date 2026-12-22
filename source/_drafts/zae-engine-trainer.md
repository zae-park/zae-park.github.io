---
title: "zae-engine: 학습 실험을 위한 Trainer의 추상화"
date: 2026-12-21 12:05:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 5
mathjax: true
summary: "분류와 복원 실험을 비교하며 train_step과 test_step의 추상화 경계를 설명한다"
---

분류 실험에서 복원 실험으로 넘어가면 모델뿐 아니라 배치의 구성, 모델 호출 횟수, 손실의 의미까지 바뀐다. 반면 역전파와 파라미터 갱신, 장치 이동, 평가 모드 전환은 반복된다. Trainer의 추상화는 이 두 종류의 변경을 분리하는 데서 출발한다.

## 학습 루프에서 분리할 계산

먼저 학습만 직접 작성해 보자. 각 함수에 해당 모델과 그 파라미터를 관리하는 옵티마이저를 넘긴다. 입력은 이미 모델과 같은 장치에 있다.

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

`run`은 에포크를, `run_epoch`는 배치를 순회한다. 한 번의 `run_batch`에서는 학습과 평가 중 하나만 실행한다. 그 안에서 실험별로 달라지는 부분이 `train_step`과 `test_step`이다.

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

`run_batch`는 튜플의 원소나 사전의 값을 장치로 옮긴다. 학습이면 `model.train()`과 `zero_grad()` 뒤에 `train_step`을 부른다. 반환된 사전에서 `step_dict["loss"].backward()`를 실행하고, 설정했다면 기울기를 제한한 뒤 `optimizer.step()`을 호출한다. `fit`과 `agree`만 반환하면 키 조회가 실패하고, `loss.item()`을 넘기면 그래프가 끊긴다. 텐서를 그대로 넘겨도 공통 `logging`이 기록할 때 분리해 CPU로 옮긴다.

평가에서는 `model.eval()`로 드롭아웃 등의 동작을 바꾸고 `torch.no_grad()` 안에서 `test_step`을 실행한다. 두 경로 모두 기록하고 진행 횟수를 올린다. 따라서 이 횟수만으로 옵티마이저 갱신 횟수를 셀 수 없다.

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

두 모델을 번갈아 갱신하거나 네 배치마다 한 번씩 기울기를 모으는 경우에는 이 경계가 맞지 않는다. 전자는 어느 옵티마이저를 언제 실행할지, 후자는 언제 기울기를 지울지가 실험에 속한다. `train_step` 안에서 직접 갱신하면 바깥 갱신도 남는다. 이런 실험은 `run_batch`까지 다시 정의해야 한다.

## 저장할 모델을 고르는 시점

복원에서 학습 손실 2와 검증 손실 0.36은 항의 구성부터 다르다. 저장을 결정하려면 같은 기준으로 평가한 여러 시점의 기록이 필요하다. `run_epoch`는 로그를 초기화하고 로더의 배치마다 `run_batch`를 호출한다. `run`은 학습 순회가 끝나면 검증 로더가 있을 때만 평가로 전환해 다시 순회하고 학습 모드로 돌아온다. 스케줄러도 설정에 따라 배치 갱신 직후 또는 에포크 끝에서 진행한다.

여기서 `check_better`가 받는 값은 검증 배치별 `loss`의 평균이다. 검증 로더가 없으면 학습 기록을 쓴다. 비교 기준은 실험의 평가 목적에 맞춰 정의해야 한다.

실험별 계산을 분리한 뒤에는 정밀도와 저장 정책처럼 실행 환경에 해당하는 변경을 독립적으로 구성할 수 있다.

[Trainer 구현](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/_trainer.py) · [실험 자료](https://github.com/zae-park/zae-park.github.io/tree/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series)
