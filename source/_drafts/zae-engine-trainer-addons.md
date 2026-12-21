---
title: "zae-engine: 실험마다 달라지는 계산과 Trainer의 기록·저장 확장"
date: 2026-12-21 12:02:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 3
mathjax: true
summary: "두 번 예측하는 복원 실험에서 한 번의 갱신을 공유하는 조건을 찾고, add_on이 만든 클래스에서 기록과 저장이 어떻게 이어지는지 추적한다."
---

분류 실험을 마치고 신호 복원 실험을 시작한다고 해 보자. 이번에는 같은 원본에 서로 다른 잡음을 섞어 두 번 예측한다. 두 결과가 얼마나 비슷한지 매 배치 기록하되, 체크포인트는 깨끗한 원본에 대한 검증 오차가 줄었을 때만 남기려 한다. 분류 코드에서 어디까지 가져올 수 있을까.

이 상황에는 서로 독립적인 선택이 두 가지 있다. 복원 모델을 두 번 호출하는 실험은 외부 로거 없이도 돌아가야 한다. 반대로 분류기를 돌릴 때도 같은 저장 규칙을 쓰고 싶다. PyTorch 연구 프레임워크 zae-engine은 **배치에서 계산할 값은 메서드로, 그 값을 기록하고 저장하는 방식은 클래스 조합으로** 열어 둔다. 아래는 실제 구현을 이 가상 실험에 대입해 본 설계 분석이다.[^1]

## 두 루프에서 함께 바뀌는 줄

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

![분류와 복원의 서로 다른 입력과 예측이 같은 loss 키를 통해 한 번의 갱신으로 이어진다](/diagrams/zae-engine/trainer.svg)

**[Figure 1]** — 두 루프를 겹쳐 보면 가운데 계산만 갈라진다. 복원에서 fit과 agree도 기록하지만 기울기를 구할 때 읽는 키는 loss 하나다.

## 한 번 갱신한다는 약속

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

두 모델을 번갈아 갱신하거나 네 배치마다 한 번씩 기울기를 모으는 경우에는 이 경계가 맞지 않는다. 전자는 어느 옵티마이저를 언제 실행할지, 후자는 언제 기울기를 지울지가 실험에 속한다. `train_step` 안에서 직접 갱신하면 바깥 갱신도 남는다. 이런 실험은 `run_batch`까지 다시 정의해야 한다.

## 저장할 모델을 고르는 시점

복원에서 학습 손실 2와 검증 손실 0.36은 항의 구성부터 다르다. 저장을 결정하려면 같은 기준으로 평가한 여러 시점의 기록이 필요하다. `run_epoch`는 로그를 초기화하고 로더의 배치마다 `run_batch`를 호출한다. `run`은 학습 순회가 끝나면 검증 로더가 있을 때만 평가로 전환해 다시 순회하고 학습 모드로 돌아온다. 스케줄러도 설정에 따라 배치 갱신 직후 또는 에포크 끝에서 진행한다.

여기서 `check_better`가 받는 값은 검증 배치별 `loss`의 평균이다. 검증 로더가 없으면 학습 기록을 쓴다. 32개짜리 배치의 평균 오차가 0이고 마지막 한 개의 오차가 1이면 비교값은 0.5다. 모든 표본의 오차가 0.1인 다른 모델이 이 기준에서는 이긴다. 표본별 평균은 첫 모델이 1/33로 더 작다. 저장 기능을 붙이기 전에 `run`의 집계부터 확인해야 하는 이유다.

## 기록과 저장을 서로 다른 메서드에 붙이기

기본 Trainer에 로거 종류와 저장 형식별 분기를 넣으면 한 파일에서 실행 순서를 읽기 쉽다. 대신 전송 서비스 하나를 추가해도 모든 실험이 쓰는 클래스를 수정한다. 로거와 저장 객체를 주입하는 합성은 의존성을 생성자에 드러내고 테스트 대역을 넣기 좋다. 이때도 기본 루프가 두 객체를 호출할 시점을 알아야 한다. 여러 수신자를 콜백 목록에 등록하면 동시 전송은 편하지만, 개선된 경우에만 저장하려면 비교 결과나 이전 최저값을 전달하는 이벤트가 필요하다.

이미 `logging`과 `check_better`가 분리돼 있다면 두 메서드를 믹스인으로 덮어쓸 수도 있다. 고정된 조합은 클래스 선언 한 줄로 읽힌다. 다만 분류와 복원 각각에 저장만, 기록만, 둘 다 쓰는 조합을 이름 붙이다 보면 계산 코드와 무관한 하위 클래스가 늘어난다.

`Restore.add_on(StateManagerAddon, WandBLoggerAddon)`은 그 선언을 실행 시점으로 미룬다. 내부 반복문의 전부는 매번 `base_cls = add_on.apply(base_cls)`로 바꾸는 일이다. 첫 `apply`는 `Restore`를 상속한 `TrainerWithStateManager`를 만들고, 둘째는 그 클래스를 상속한 `WandBLogger`를 만든다. 반환값을 호출해야 비로소 모델과 옵티마이저를 가진 인스턴스가 생긴다.[^2][^3]

![마지막에 생성한 WandBLogger부터 탐색하며 logging과 check_better가 서로 다른 클래스에서 시작하는 표](/diagrams/zae-engine/addons.svg)

**[Figure 2]** — 생성은 아래에서 위로, 메서드 탐색은 위에서 아래로 읽는다. 각 열의 숫자는 해당 메서드에 진입하는 순서다. 빈 자리는 호출을 소비하지 않는다.

`logging`은 가장 바깥에서 시작한다. `super().logging`은 저장 클래스와 `Restore`를 건너뛰고 `Trainer`에 기록한다. 돌아온 뒤에야 WandB 설정이 있으면 전송한다. 이때 텐서마다 `.item()`을 호출하므로 배치 전체 예측을 그대로 추가하면 여러 원소를 스칼라로 바꾸다 실패한다. 여기서 반환한 세 손실은 모두 스칼라다.

`check_better`는 저장 클래스에서 처음 발견된다. 기본 비교를 호출해 참일 때만 모델과 옵티마이저, 스케줄러 상태를 쓴다. 이전 최저가 0.42라면 0.35에서 저장하고 같은 0.35에서는 건너뛴다. 생성할 때 `save_path`가 필요하며, 세 파일을 쓰는 것만으로 데이터 로더와 난수 상태까지 이어지지는 않는다.

```python
from pathlib import Path
from tempfile import TemporaryDirectory
from zae_engine.trainer.addons import StateManagerAddon, WandBLoggerAddon

Saved = Restore.add_on(StateManagerAddon, WandBLoggerAddon)
print([c.__name__ for c in Saved.__mro__[:4]])
with TemporaryDirectory() as folder:
    t = make(Saved, nn.Conv1d(1, 1, 1), save_path=folder)
    t.run_batch((a, -a, clean))
    assert len(t.log_train["loss"]) == 1
    t.loss_buffer = 0.42
    print(t.check_better(1, 0.35), t.check_better(2, 0.35))
    print(sorted(p.name for p in Path(folder).iterdir()))
```

외부 전송 설정을 비운 이 실행에서는 `True False`와 `model.ckpt`, `optimizer.zae`, `scheduler.zae`가 남는다. 임시 디렉터리를 벗어나면 파일은 지워진다. 실제 전송이나 학습 재개까지 확인하는 예제는 아니다.


두 확장이 **같은 메서드**를 정의하면 어떨까. 외부 서비스 없이 호출 순서만 관찰하도록 두 로거를 만들어 보자.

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

메서드 탐색 순서(MRO)의 앞부분은 `SecondLayer → FirstLayer → Restore → Trainer`다. 실제 출력은 `['second', 'first'] 1`이다. `Restore`는 기록 메서드가 없어 지나치고, 두 확장이 모두 `super()`에 위임해 기본 로그까지 한 건 남는다. 바깥 메서드에서 위임을 빼면 안쪽 기록도 함께 끊긴다.

생성자에서는 위임해도 정보가 사라질 수 있다. WandB와 Neptune 확장은 둘 다 `kwargs.pop("web_logger", None)`을 실행한다. 먼저 꺼낸 쪽이 설정을 소비하므로 순서를 뒤집어도 두 곳에 전송할 수 없다. 처음의 기록과 저장은 서로 다른 시점에 개입했지만, 같은 값을 두 곳에 보내는 요구라면 로거 하나에 두 전송 객체를 넘기는 편이 자연스럽다.

[^1]: [Trainer](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/_trainer.py)
[^2]: [StateManagerAddon](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/state_manager.py)
[^3]: [Logger Add-ons](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/web_logger.py)
