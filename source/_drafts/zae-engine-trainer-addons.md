---
title: "동적 클래스 상속으로 조립하는 PyTorch Trainer"
date: 2026-12-21 12:02:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 3
mathjax: true
summary: "동적 클래스 상속으로 조립하는 PyTorch Trainer"
---

연구마다 달라지는 것은 모델만이 아니다. Loss와 batch 처리, 평가 방식도 달라진다. 반면 optimizer 갱신, device 이동, checkpoint와 로그는 반복된다. zae-engine의 Trainer는 이 두 영역을 분리하면서 필요한 확장 기능을 연구자가 선택할 수 있게 설계했다.

## 연구 로직과 학습 실행의 분리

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

**Figure 1.** — 합성 batch를 사용한 학습 실행 흐름. 연구자가 구현하는 부분은 step이며 실제 실행 결과는 아니다.

run은 epoch와 validation 전환을, run_epoch는 batch 순회와 metric 집계를 관리한다. scheduler의 타입 표기에는 None이 허용되지만 run의 검사 및 step 호출은 None을 안전하게 처리하지 않는다. 실제 사용 시 scheduler 계약을 확인해야 한다.

## 동적 클래스 생성과 MRO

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

## 확장 기능 사이의 계약

이 구조는 자동 충돌 해결 시스템이 아니다. 각 Add-on이 super를 적절히 호출하고 자신의 인자와 속성을 다른 기능과 충돌하지 않게 관리해야 한다. 예를 들어 WandB와 Neptune Logger는 동일한 web_logger 인자 및 속성을 사용한다. 두 기능을 함께 적용하면 바깥쪽 클래스가 인자를 먼저 소비하므로 독립적인 초기화가 보장되지 않는다.

StateManager는 모델, optimizer, scheduler 상태를 각각 파일로 저장한다. RNG와 전체 진행 상태를 포함한 원자적 checkpoint는 아니다. 외부 Logger는 인증 및 서비스가 필요하고 tensor를 item()으로 변환하는 경로는 scalar가 아닌 tensor에 적용할 때 실패할 수 있다. 이 글의 클래스 조합과 실행 예시는 고정 커밋의 정적 분석이며 실제 외부 서비스 연동은 검증하지 않았다.

[^1]: [Trainer](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/_trainer.py)
[^2]: [StateManagerAddon](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/state_manager.py)
[^3]: [Logger Add-ons](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/web_logger.py)
