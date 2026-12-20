---
title: "AI 에이전트를 활용한 데이터 라벨링 자동화"
date: 2026-12-20 12:03:00
tags: [zae-labeler, Data Annotation, AI Research]
categories: AI Research
project: zae-labeler
series: Dataset Annotation
series_order: 3
summary: 예측과 승인 분리, BYOK 및 MCP를 통한 라벨 생성.
---

라벨링 도구가 데이터와 정답의 표현을 이미 알고 있다면 AI에게 반복 작업을 맡길 수도 있다. 그러나 AI가 생성한 결과를 그대로 학습에 사용하는 것과 사람이 검토할 후보를 만드는 것은 다른 일이다.

## 1. 예측과 학습용 정답을 구분하기

고양이 사진을 AI가 개로 분류했다고 가정하자. 이 결과를 가져오는 기능과 정답으로 승인하는 기능이 같다면 잘못된 예측이 학습 데이터에 포함될 수 있다.

![AI 예측과 사람의 수정 및 승인 예시](/diagrams/zae-labeler/review.svg)

**[Figure 1] 예측과 승인 분리** — 가상의 오분류를 사람이 수정하는 사례.

zae-labeler의 변경 이력에는 예측 가져오기, 검수 상태, 승인 항목 내보내기, 승인 보호 및 LabelCodec이 기록되어 있다.[^1] LabelCodec은 모델 결과와 앱의 라벨 표현 사이의 변환을 담당하는 경계로 이해할 수 있다. 구조화된 출력도 의미상 올바른 정답을 보장하지 않으므로 검수는 여전히 필요하다.

Label Studio도 예측 가져오기와 ML Backend를 제공한다.[^2] 두 도구 모두 예측을 활용할 수 있으며 비교할 지점은 예측을 생성하는 서비스와 연결하는 방법이다.

## 2. 별도의 모델 서버가 필요한가?

자체 모델을 반복 학습하고 추론한다면 ML Backend를 별도 서비스로 구성하는 방식이 자연스럽다. 반면 이미 사용 중인 AI 에이전트로 작은 PoC를 진행하려는 경우에는 모델 서버를 새로 준비하는 과정이 부담이 될 수 있다.

BYOK는 사용자가 자신의 API 키를 등록해 모델을 호출하는 방식이다. 모델 선택과 비용 관리가 가능하지만 별도 API 사용료가 발생할 수 있다. 기존 구독 기반 에이전트를 활용하는 경로도 제공하고자 한 이유는 접근성을 높이기 위해서다. 구독으로 가능한 호출 범위는 제품 정책과 사용량 제한에 따라 달라진다.

![직접 API와 MCP 브릿지 연결 경로](/diagrams/zae-labeler/agent.svg)

**[Figure 2] 두 가지 AI 연결 경로** — 공개 변경 이력을 바탕으로 단순화한 구조.

공개 변경 기록에는 Node MCP stdio 브릿지, localhost SSE/POST, Origin 제한, 브라우저 탭 연결과 조회 및 저장 도구가 포함된다.[^3] 외부 에이전트가 도구를 호출하고 브릿지가 브라우저 작업 환경과 요청을 주고받는 구조다. MCP Prompt와 Claude Code Skill은 작업 지시를 전달하는 수단이다.

## 3. 자동화의 경계

로컬 브릿지를 사용한다고 해서 외부 모델로 데이터가 전송되지 않는 것은 아니다. 모델이 이미지를 분석하는 과정에서 어떤 데이터가 전달되는지, 연결이 끊겼을 때 결과가 어떻게 처리되는지 확인해야 한다. 승인된 라벨을 보호하는 정책 역시 실제 호출 경로별 검증이 필요하다.

현재 공개 변경 기록으로 구현 방향은 확인할 수 있지만 모델별 정확도, 구독 비용 절감량, 실제 작업 시간은 측정하지 않았다. 자동화의 목표는 사람이 검토할 수 있는 작업 흐름을 만드는 것이다.

[^1]: [검수 변경](https://github.com/zae-park/zae-labeler/commit/aa909e4f), [구조화 출력 및 승인 관련 변경](https://github.com/zae-park/zae-labeler/commit/6677270c).
[^2]: [Label Studio ML Backend](https://labelstud.io/guide/ml.html), [예측 가져오기](https://labelstud.io/guide/predictions.html).
[^3]: [MCP 연결 변경](https://github.com/zae-park/zae-labeler/commit/a0db647a), [후속 변경](https://github.com/zae-park/zae-labeler/commit/9d5f7680).
