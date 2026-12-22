---
title: "zae-engine: 학습 실행 환경을 확장하는 Add-on 설계"
date: 2026-12-21 12:06:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 6
mathjax: true
summary: "동적 상속과 메서드 위임으로 학습 계산과 실행 환경을 분리한다"
---

앞 편에서 학습 계산을 train_step으로 분리했다. 이제 같은 복원 실험에 체크포인트 저장을 추가하거나 정밀도 설정을 바꾸고 싶다고 가정하자. 계산 자체를 다시 구현하지 않고 실행 환경을 변경하는 것이 Add-on의 역할이다.

## 기록과 저장의 확장 경계

기본 Trainer에 로거 종류와 저장 형식별 분기를 넣으면 한 파일에서 실행 순서를 읽기 쉽다. 대신 전송 서비스 하나를 추가해도 모든 실험이 쓰는 클래스를 수정한다. 로거와 저장 객체를 주입하는 합성은 의존성을 생성자에 드러내고 테스트 대역을 넣기 좋다. 이때도 기본 루프가 두 객체를 호출할 시점을 알아야 한다. 여러 수신자를 콜백 목록에 등록하면 동시 전송은 편하지만, 개선된 경우에만 저장하려면 비교 결과나 이전 최저값을 전달하는 이벤트가 필요하다.

이미 `logging`과 `check_better`가 분리돼 있다면 두 메서드를 믹스인으로 덮어쓸 수도 있다. 고정된 조합은 클래스 선언 한 줄로 읽힌다. 다만 분류와 복원 각각에 저장만, 기록만, 둘 다 쓰는 조합을 이름 붙이다 보면 계산 코드와 무관한 하위 클래스가 늘어난다.

`Restore.add_on(StateManagerAddon, WandBLoggerAddon)`은 그 선언을 실행 시점으로 미룬다. 내부 반복문의 전부는 매번 `base_cls = add_on.apply(base_cls)`로 바꾸는 일이다. 첫 `apply`는 `Restore`를 상속한 `TrainerWithStateManager`를 만들고, 둘째는 그 클래스를 상속한 `WandBLogger`를 만든다. 반환값을 호출해야 비로소 모델과 옵티마이저를 가진 인스턴스가 생긴다.[^2][^3]

![동적 클래스 구성과 메서드 탐색](/diagrams/zae-engine/addons.svg)

**[Figure 1]** — 클래스 확장 방향과 메서드 탐색 방향을 구분한다.

`logging`은 가장 바깥에서 시작한다. `super().logging`은 저장 클래스와 `Restore`를 건너뛰고 `Trainer`에 기록한다. 돌아온 뒤에야 WandB 설정이 있으면 전송한다. 이때 텐서마다 `.item()`을 호출하므로 배치 전체 예측을 그대로 추가하면 여러 원소를 스칼라로 바꾸다 실패한다. 여기서 반환한 세 손실은 모두 스칼라다.

`check_better`는 저장 클래스에서 처음 발견된다. 기본 비교를 호출해 참일 때만 모델과 옵티마이저, 스케줄러 상태를 쓴다. 이전 최저가 0.42라면 0.35에서 저장하고 같은 0.35에서는 건너뛴다. 생성할 때 `save_path`가 필요하며, 세 파일을 쓰는 것만으로 데이터 로더와 난수 상태까지 이어지지는 않는다.

실제 실행에서는 비교 결과 True, False와 model.ckpt, optimizer.zae, scheduler.zae의 생성을 확인했다. 원격 전송이나 학습 재개의 동등성은 검증 범위에 포함되지 않았다.


두 확장이 **같은 메서드**를 정의할 때는 메서드 탐색 순서가 중요하다. 외부 서비스 없이 호출 순서만 관찰하도록 두 로거를 만들어 보자.

두 확장이 각각 logging을 재정의하고 super().logging(step_dict)에 위임하도록 구성했다.

메서드 탐색 순서(MRO)의 앞부분은 `SecondLayer → FirstLayer → Restore → Trainer`다. 실제 출력은 `['second', 'first'] 1`이다. `Restore`는 기록 메서드가 없어 지나치고, 두 확장이 모두 `super()`에 위임해 기본 로그까지 한 건 남는다. 바깥 메서드에서 위임을 빼면 안쪽 기록도 함께 끊긴다.

## 실행 자체를 바꾸는 확장

기록이나 저장은 기존 실행의 특정 시점에 개입한다. Mixed Precision은 역전파와 갱신의 방식 자체를 바꾼다. FP16 학습에서는 autocast 범위에서 모델 계산을 수행하고 Loss를 얻은 뒤 GradScaler로 손실을 스케일링한다. 스케일링된 기울기를 그대로 파라미터에 적용하지 않고 scaler.step을 통해 갱신하며 scaler.update로 다음 스케일을 조정한다. Gradient Clipping이 필요하면 스케일을 제거한 기울기에 적용해야 한다.

이때 train_step이 반환하는 loss 계약은 유지된다. PrecisionMixer가 run_batch를 재정의하는 이유는 이 실행 순서가 단순한 기록 Callback으로 대체되기 어렵기 때문이다. 위 설명은 정상적인 FP16 실행 계약을 기준으로 하며 GPU 성능이나 수정 후 분기의 실측 결과를 주장하지 않는다.

## 학습률 정책의 조합

SchedulerChain은 Add-on과 별개의 실행 제어 요소다. Warmup과 Cosine Annealing을 연결하면 학습률 정책을 구간별로 구성할 수 있다. 각 Scheduler가 동일한 Optimizer를 참조해야 실제 파라미터 갱신에 하나의 학습률 정책이 적용된다. 전환 시점과 초기 학습률, 마지막 학습률은 실험 설정의 일부다. 실제 곡선은 수정된 구현에서 다시 측정한 뒤 사용한다.


학습 실행을 구성하는 것과 연구 목적에 맞는 평가 단위를 정의하는 것은 별개의 문제다. 다음 편에서는 시계열 이벤트의 평가를 다룬다.

[Trainer Add-ons](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/trainer/addons/) · [SchedulerChain](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/schedulers/core.py) · [실험 자료](https://github.com/zae-park/zae-park.github.io/tree/dev/experiments/engine-series)
