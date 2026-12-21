---
title: "zae-engine: 학습 루프와 부가 기능을 분리한 Trainer 설계"
date: 2026-12-21 12:02:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 3
mathjax: true
summary: "연구별 loss와 batch 처리 코드를 공통 학습 루프에서 분리하고, 동적 상속으로 Checkpoint와 Logger를 조합하는 방법을 설명한다."
---

모델을 구현하는 일과 모델을 학습시키는 일은 서로 다른 종류의 반복을 포함한다. 앞선 두 글에서는 모델의 골격과 연산 모듈을 재사용하는 방법을 다뤘다. 그런데 모델을 쉽게 구성할 수 있게 되어도 새로운 연구를 시작할 때마다 학습 코드를 처음부터 작성한다면 실험을 시작하기까지의 부담은 여전히 남는다.

예를 들어 이미지 분류 모델을 학습하던 코드를 신호 복원 연구에 사용한다고 생각해 보자. 입력과 정답의 형태, 모델의 호출 방법, loss의 계산은 달라진다. 하지만 gradient를 초기화하고 loss를 역전파한 뒤 optimizer를 갱신하는 순서는 그대로다. 학습과 평가 모드를 구분하고 결과를 기록하는 작업도 반복된다.

이때 모든 연구를 하나의 범용 학습 함수로 처리하려고 하면 오히려 연구별 조건이 함수 내부로 들어오기 시작한다. 분류인지 복원인지에 따라 batch를 해석하는 분기가 생기고, 새로운 loss가 추가될 때마다 공통 코드가 바뀐다. 반대로 연구별로 전체 학습 루프를 복제하면 gradient 초기화나 평가 모드 처리 같은 공통 로직의 수정 사항을 여러 곳에 반영해야 한다.

Trainer를 설계할 때 중요한 문제는 학습 코드를 얼마나 많이 감출 수 있는지가 아니라, **연구자가 직접 결정해야 하는 부분과 반복적으로 수행되는 부분의 경계를 어디에 둘 것인가**였다.

## 학습 코드에서 연구의 가설을 분리하기

일반적인 PyTorch 학습 코드를 단순화하면 다음과 같다. 실제 과거 코드가 아니라 책임의 경계를 설명하기 위한 예시다.

```python
for x, y in loader:
    optimizer.zero_grad()
    logits = model(x)
    loss = F.cross_entropy(logits, y)
    loss.backward()
    optimizer.step()
```

이 코드에서 모델 호출과 loss 계산은 연구의 목적에 따라 바뀐다. 신호 복원이라면 logits 대신 복원된 신호를 얻고, cross entropy 대신 원본 신호와의 오차를 계산한다. 반면 optimizer를 갱신하는 절차는 같은 단일 optimizer 실험이라면 달라질 필요가 없다.

그렇다면 loss 함수만 인자로 받으면 충분할까? 입력이 하나인 분류 모델에서는 가능하지만, 여러 입력을 받거나 모델을 두 번 호출해 consistency loss를 계산하는 연구에서는 loss 함수만으로는 부족하다. 모델의 forward 호출까지 공통 Trainer가 결정하면 연구자는 그 틀에 맞춰 모델 자체를 변경해야 한다. 반대로 backward까지 연구자에게 맡기면 공통 학습 루프가 담당할 수 있는 부분이 지나치게 줄어든다.

따라서 batch를 받아 모델을 호출하고 최적화할 loss를 계산하는 단위를 연구자가 정의하도록 했다. Trainer는 그 결과를 받아 학습을 실행한다. 이것이 train_step을 추상 메서드로 둔 이유다. 기본 구현을 제공하지 않는 것은 모든 연구에 공통으로 적용할 수 있는 batch 해석이나 loss가 존재하지 않기 때문이다.

평가 역시 학습과 동일한 계산이라고 가정하지 않았다. 학습에서는 미분 가능한 목적 함수가 필요하지만, 평가에서는 예측을 후처리하거나 전체 데이터에 대한 지표를 계산할 수 있다. 예를 들어 신호 복원에서는 MSE로 학습하되 평가 시 복원된 신호의 특성을 별도로 측정할 수 있다. 그래서 test_step도 독립적인 추상 메서드로 두었다. 두 계산이 같다면 연구 클래스에서 하나를 재사용하면 된다.

## 연구자가 작성하는 Step과 Trainer가 실행하는 학습 루프

Trainer는 train_step과 test_step을 추상 메서드로 제공한다. 연구자는 batch에서 어떤 입력을 사용하고 어떤 loss를 계산할지 결정한다. Trainer는 반환된 dictionary의 loss를 이용해 backward와 optimizer.step을 수행한다.[^1]

```python
class MyTrainer(Trainer):
    def train_step(self, batch):
        x, y = batch
        logits = self.model(x)
        return {"loss": F.cross_entropy(logits, y)}

    def test_step(self, batch):
        return self.train_step(batch)
```

32개의 10차원 입력과 2-class linear model을 가정하면 logits는 [32,2], cross entropy는 scalar가 된다. 학습 모드에서는 zero_grad 이후 이 scalar로 역전파하고 필요하면 gradient clipping을 적용한다. 평가 모드에서는 eval과 no_grad 아래 test_step을 호출한다.

![Trainer loop](/diagrams/zae-engine/trainer.svg)

**Figure 1.** — 학습에서는 loss를 역전파하고 평가에서는 가중치를 갱신하지 않는다. 두 경로 모두 결과를 기록한다.

### Loss와 평가 지표를 바꾸는 위치

분류 대신 신호 복원 모델을 학습한다면 입력과 목표 신호가 [32,1,256]인 batch에서 모델 출력도 [32,1,256]으로 구성할 수 있다. 이때 8192개 원소의 제곱 오차 평균을 loss로 반환하면 Trainer의 backward와 optimizer.step은 바뀌지 않는다.

```python
def train_step(self, batch):
    noisy, clean = batch
    restored = self.model(noisy)
    loss = F.mse_loss(restored, clean)
    return {"loss": loss}
```

Step을 정의했다고 해서 모든 학습 절차를 하나의 메서드에 넣을 필요는 없다. batch 단위로 수행되는 작업과 epoch 전체를 봐야 결정할 수 있는 작업은 서로 다른 범위를 갖는다. 예를 들어 optimizer 갱신은 batch의 loss를 이용하지만, validation 결과를 바탕으로 모델을 저장할지 결정하는 작업은 여러 batch의 결과를 모은 뒤에 수행해야 한다.

이 차이를 기준으로 실행 구조를 세 층으로 나눌 수 있다. run_batch는 한 batch의 실행을 책임지고, run_epoch는 loader를 순회하면서 결과를 모으며, run은 학습과 검증의 순서 및 epoch 진행을 관리한다. 연구자가 일반적인 loss만 변경한다면 step만 수정하면 된다. 여러 optimizer를 교대로 갱신하거나 gradient accumulation을 도입한다면 run_batch의 실행 계약 자체를 변경해야 한다. 학습과 검증의 순서를 바꾸는 연구라면 run을 재정의하는 것이 더 적절하다. 추상화의 깊이에 따라 변경할 위치가 달라지는 구조다.

run은 epoch 단위로 run_epoch를 호출하고 validation loader가 있으면 test 모드로 전환한다. run_epoch는 batch마다 run_batch를 호출한 후 metric_on_epoch_end의 결과를 저장한다. 예를 들어 batch별 예측과 정답을 기록한 뒤 epoch 끝에서 전체 정확도를 계산하도록 metric_on_epoch_end를 재정의할 수 있다. batch마다 계산한 정확도를 단순 평균하는 대신 전체 정답 개수를 기준으로 계산할 수 있는 위치다.

### 실행 결과로 확인하는 학습과 평가의 차이

입력 1, 목표 0, 초기 가중치 1인 bias 없는 선형 모델을 생각해 보자. MSE는 1이고 가중치에 대한 gradient는 2다. SGD의 학습률이 0.1이면 한 번의 갱신 후 가중치는 0.8이 된다. 동일한 batch를 평가 모드로 전달하면 loss는 0.64지만 가중치는 그대로 유지된다. 이 작은 합성 예시는 모델 성능을 비교하기 위한 것이 아니라 Trainer의 실행 계약을 확인하기 위한 것이다. CI에서는 실제 Trainer를 상속해 학습 시 가중치 변경과 평가 시 불변성을 검증한다.

## 학습 루프를 수정하지 않고 기능을 추가하기

Step을 분리하면 연구별 loss를 바꾸기는 쉬워진다. 그러나 checkpoint를 저장하거나 외부 서비스에 기록하려면 loss 계산과는 다른 확장 지점이 필요하다. 예를 들어 checkpoint는 epoch 종료 시 평가 결과에 따라 저장하고, logger는 batch마다 결과를 기록한다. 두 기능을 train_step에 넣으면 평가와 저장의 책임이 섞이고, 연구마다 같은 코드를 다시 작성하게 된다.

처음부터 모든 기능을 기본 Trainer에 넣고 생성자 옵션으로 활성화하는 방법도 가능하다. 그러나 저장 형식이나 외부 Logger가 늘어날수록 기본 클래스가 해당 기능의 초기화와 의존성을 알아야 한다. 실험에서 사용하지 않는 기능까지 Trainer의 설정 표면에 노출된다.

Callback을 사용하면 이러한 기능을 독립 객체로 분리할 수 있다. 다만 callback이 개입할 수 있는 위치는 Trainer가 이벤트로 제공하는 지점에 의존한다. 단순 기록에는 적합하지만 기존 메서드의 결과를 변경하거나 초기화 자체를 확장하려면 별도의 계약이 필요하다. 동적 상속은 이미 Python 클래스가 제공하는 메서드 재정의와 super 호출을 활용한다. 이는 callback보다 항상 우월하다는 뜻이 아니라, 연구자가 기본 실행 메서드까지 수정할 수 있는 구조와 일관된 확장 방식을 선택한 것이다.

zae-engine은 이미 존재하는 logging과 check_better 메서드를 확장 지점으로 사용한다. 연구 클래스는 그대로 두고 선택한 Add-on이 그 클래스를 상속하는 새 클래스를 반환하도록 한다.

### 동적 클래스 생성과 MRO

Checkpoint와 외부 Logger를 사용하기 위해 연구자가 매번 상속 클래스를 직접 정의하는 대신 add_on은 클래스 자체를 반환한다.

```python
ExtendedTrainer = MyTrainer.add_on(
    StateManagerAddon, WandBLoggerAddon
)
```

실제 add_on은 cls를 base_cls로 두고 각 Add-on의 apply에 직전 클래스를 전달한다. StateManagerAddon.apply는 전달된 클래스를 상속하는 TrainerWithStateManager를 함수 내부에서 정의한다. 다음 WandBLoggerAddon.apply는 그 반환 클래스를 다시 상속한다.[^1][^2][^3]

![Dynamic inheritance](/diagrams/zae-engine/addons.svg)

**Figure 2.** — Add-on 적용 순서와 생성된 클래스의 MRO. 마지막 Add-on이 가장 바깥쪽 클래스가 된다.

생성된 인스턴스에서 logging을 호출하면 WandBLogger의 메서드가 먼저 선택되고 super().logging을 통해 기본 Trainer의 기록을 수행한 뒤 외부 로그를 전송한다. check_better는 StateManager의 구현이 선택되어 기본 비교 결과가 True일 때 save_state를 호출한다.

StateManager는 save_path와 save_format을 kwargs에서 소비하고 나머지를 super에 전달한다. WandBLogger도 web_logger 설정을 소비한다. 사용자는 연구 로직을 수정하지 않고 확장 클래스를 선택할 수 있다.

정적 상속으로 기능 조합을 표현하면 checkpoint만 사용하는 클래스와 logger까지 사용하는 클래스를 각각 선언해야 한다. Mixin의 다중 상속은 클래스 선언 시 조합을 결정하며, callback은 학습 루프가 호출하는 이벤트 계약을 별도로 정의한다. 현재 방식은 기존 연구 클래스의 메서드 탐색 경로에 새 단일 상속 계층을 삽입한다. 따라서 callback에 노출되지 않은 메서드도 재정의할 수 있지만, 그만큼 내부 계약에 대한 결합도가 높다.

적용 순서를 반대로 하면 StateManager가 가장 바깥 클래스가 된다. 두 기능이 서로 다른 메서드를 재정의할 때는 차이가 작지만 같은 메서드를 재정의하면 마지막에 적용한 클래스부터 호출된다. super를 생략하는 구현은 그 아래의 동작을 차단한다. 따라서 같은 메서드를 확장하는 Add-on은 호출 순서까지 고려해 조합해야 한다.

## Checkpoint와 Logger가 실제로 호출되는 시점

두 Add-on을 조합했을 때 중요한 것은 클래스 이름보다 실제 호출 순서다. 테스트용 Add-on 두 개로 고정된 Trainer 소스를 실행하면 마지막에 적용한 클래스의 logging이 먼저 호출되고, super를 따라 앞선 Add-on과 기본 Trainer의 기록이 이어진다. 학습 batch에서는 가중치가 변경되고 평가 batch에서는 유지되는 것도 확인했다. 이 검증은 외부 서비스 전송이나 checkpoint 파일 복구까지 확인한 것은 아니다.

이 구조는 자동 충돌 해결 시스템이 아니다. 각 Add-on이 super를 적절히 호출하고 자신의 인자와 속성을 다른 기능과 충돌하지 않게 관리해야 한다. 예를 들어 WandB와 Neptune Logger는 동일한 web_logger 인자 및 속성을 사용한다. 두 기능을 함께 적용하면 바깥쪽 클래스가 인자를 먼저 소비하므로 독립적인 초기화가 보장되지 않는다.

StateManager는 epoch가 끝나고 Trainer가 check_better를 호출할 때 개입한다. 가령 이전 최저 loss가 0.42이고 현재 loss가 0.35라면 기본 비교가 True를 반환하고 save_state가 호출된다. 저장 기능은 모델과 optimizer, scheduler의 상태를 다룬다. 반면 WandBLogger는 batch마다 logging에 개입한다. 기본 Trainer의 로그 기록을 먼저 실행하고 scalar tensor를 Python 값으로 바꿔 외부 서비스로 보낸다. 두 기능의 호출 주기가 서로 다르더라도 연구자가 작성한 train_step에 저장이나 전송 코드를 넣을 필요는 없다.

[^1]: [Trainer](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/_trainer.py)
[^2]: [StateManagerAddon](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/state_manager.py)
[^3]: [Logger Add-ons](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/web_logger.py)
