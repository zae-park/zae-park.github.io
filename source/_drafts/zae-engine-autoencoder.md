---
title: "zae-engine: Encoder의 재사용과 모델 아키텍처 확장"
date: 2026-12-21 12:03:00
tags: [zae-engine, PyTorch, AI Research]
categories: AI Research
project: zae-engine
series: Research Framework
series_order: 3
mathjax: true
summary: "CNN의 조립 구조를 재사용해 복원 모델과 확률적 잠재 공간을 구성하는 방법"
---

분류 모델과 복원 모델은 출력의 의미가 다르다. 분류기는 공간 정보를 압축해 클래스 점수를 만들고, 복원 모델은 압축된 표현으로부터 다시 공간 정보를 구성한다. 하지만 여러 해상도에서 Feature를 추출하는 Encoder의 조립 과정은 공유할 수 있다.

## 분류기의 조립 구조를 Encoder로 사용하기

앞 편의 CNNBase는 블록 종류와 반복 수, 채널 계약을 이용해 Stage를 만든다. 복원 모델마다 Encoder를 새로 작성하면 블록을 교체할 때마다 동일한 조립 규칙을 다시 구현해야 한다. 반대로 분류기의 최종 출력만 사용하면 공간 정보가 사라진다. AutoEncoder는 CNNBase를 구성한 뒤 stem을 Identity로 교체하고 첫 Body를 재구성한다. 분류 모델의 조립 규칙은 활용하되 Decoder가 필요로 하는 표현은 중간 Feature에서 가져온다.

중간 출력을 반환하도록 CNNBase의 forward를 변경하는 방법도 있다. 이 방법은 반환 계약이 명시적이지만 분류와 복원에서 서로 다른 반환값을 관리해야 한다. Forward Hook은 기존 반환 계약을 유지한 채 지정한 모듈의 입력 또는 출력을 수집할 수 있다. 대신 어떤 위치에 Hook을 등록하는지가 모델 구조에 의존한다.

![CNNBase와 재구성한 Encoder의 stem과 첫 블록 입력 비교](/diagrams/zae-engine/encoder.svg)

**[Figure 1]** — stem에서 해상도를 줄이지 않도록 Identity를 쓰고 첫 합성곱이 원본 한 채널을 받게 한다.

## Hook에서 Decoder까지

UNetBlock 네 단계, 기준 채널 8, 입력 [2,1,32,32]인 모델을 실행했다. Skip을 켜면 각 Stage의 첫 블록 relu2 입력과 마지막 Stage의 출력이 수집된다. relu2는 in-place 연산이므로 수집한 객체를 활성화 이전 값이라고 해석해서는 안 된다.

| 수집 위치 | 채널 | 공간 크기 |
|---|---:|---:|
| Stage 1 | 8 | 32×32 |
| Stage 2 | 16 | 16×16 |
| Stage 3 | 32 | 8×8 |
| Stage 4 | 64 | 4×4 |
| 마지막 Stage 출력 | 64 | 2×2 |

![네 단계에서 업샘플링 결과와 relu2 입력을 연결한 뒤 Decoder 블록이 채널 수를 절반으로 줄이는 U자 구조](/diagrams/zae-engine/skip.svg)

**[Figure 2]** — 크기는 채널 × 한 변²이다. ∥에서 같은 해상도의 두 Feature를 연결한다. 오른쪽 녹색 블록의 두 수는 Decoder의 입력과 출력 채널이다.

CNN의 분류 출력도 계산되지만 Decoder는 이 반환값을 사용하지 않는다. 가장 깊은 Feature를 Bottleneck에 전달하고 Decoder를 진행하면서 수집한 Feature를 역순으로 꺼낸다. Forward마다 수집 목록을 비우므로 이전 입력의 Feature를 재사용하지 않는다.

Skip Connection은 깊은 표현만으로 복원하기 어려운 공간 정보를 전달한다. Upsampling한 Feature와 같은 해상도의 Encoder Feature를 채널 방향으로 연결한다. 예를 들어 두 텐서가 [B,C,H,W]와 [B,S,H,W]라면 연결 결과는 [B,C+S,H,W]다. Decoder 블록의 입력 채널은 이 합을 반영해야 한다. 단순 덧셈과 달리 두 표현을 별개의 채널로 유지한다.

실행한 기본 AutoEncoder와 Skip 모델은 모두 [2,2,32,32]를 출력했다. 동일한 출력 Shape는 두 모델의 복원 품질이 같다는 뜻이 아니다. 구조 비교에서 확인한 것은 연결 계약과 실행 가능성이다.

## 잠재 표현을 확률 변수로 바꾸기

일반 AutoEncoder의 Encoder는 입력에 대한 하나의 표현을 만든다. VAE는 평균과 로그 분산을 추정하고 표준 정규분포에서 뽑은 잡음 $\epsilon \sim \mathcal N(0,I)$으로 잠재 변수를 구성한다.

$$
z=\mu+\exp(\tfrac12\log\sigma^2)\odot\epsilon
$$

무작위 표본을 직접 미분하는 대신 평균과 분산에 대한 미분 경로를 유지하는 재매개변수화다. zae-engine의 VAE는 AutoEncoder를 상속하고 잠재 표현을 다시 Decoder가 받을 형태로 변환한다. 조건부 VAE에서는 평균과 로그 분산을 구하기 전에 펼친 Feature에 조건 벡터를 붙인다. Decoder로 보낼 때도 잠재 변수에 같은 조건을 붙인다.

![평균에 표준편차와 잡음의 곱을 더한 뒤 fc_z를 거쳐 공간 형태로 복원하는 VAE](/diagrams/zae-engine/latent.svg)

**[Figure 3]** — 조건이 없는 VAE에서 5차원 표본을 256개 값으로 사상한 뒤 64 × 2 × 2로 재배열한다. 위에서 아래로 읽으면 두 사상과 잡음이 표본 하나를 만드는 지점이 보인다.

실험에서 잠재 차원 5를 지정했을 때 평균과 로그 분산은 [2,5]였다. 조건 차원 3을 추가한 CVAE의 fc_z 입력은 [2,8]이다. 두 모델 모두 [2,2,32,32]를 복원했다. 이 결과는 Forward의 구조적 검증이며 학습된 잠재 공간의 품질을 평가한 것은 아니다.

Encoder와 Decoder의 연결을 유지하면서 공간 연산의 차원만 바꾸는 문제는 다음 편에서 다룬다.

[AutoEncoder 및 VAE 구현](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/models/builds/autoencoder.py) · [UNetBlock](https://github.com/zae-park/zae-engine/blob/f79eb3c6721cd78b454d74b5ee738dfe43780553/zae_engine/nn_night/blocks/unet_block.py) · [실험 자료](https://github.com/zae-park/zae-park.github.io/tree/f09c89d73619da8c441077ff85d2a3970a96a372/experiments/engine-series)
