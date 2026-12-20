---
title: "AI 에이전트를 활용한 데이터 라벨링 자동화"
date: 2026-12-20 12:03:00
tags: [zae-labeler, Data Annotation, AI Research]
categories: AI Research
project: zae-labeler
series: Dataset Annotation
series_order: 4
summary: 예측과 승인 분리, BYOK 및 MCP를 통한 라벨 생성.
---

라벨링 도구가 데이터와 정답의 표현을 이미 알고 있다면 AI에게 반복 작업을 맡길 수도 있다. 그러나 AI가 생성한 결과를 그대로 학습에 사용하는 것과 사람이 검토할 후보를 만드는 것은 다른 일이다.

## 예측과 학습용 정답을 구분하기

고양이 사진을 AI가 개로 분류했다고 가정하자. 이 결과를 가져오는 기능과 정답으로 승인하는 기능이 같다면 잘못된 예측이 학습 데이터에 포함될 수 있다.

![AI 예측과 사람의 수정 및 승인 예시](/diagrams/zae-labeler/review.svg)

**[Figure 1] 예측과 승인 분리** — AI가 제안한 Dog를 사람이 Cat으로 수정한 뒤 승인하는 가상 사례다.

zae-labeler의 변경 이력에는 예측 가져오기, 검수 상태, 승인 항목 내보내기, 승인 보호 및 LabelCodec이 기록되어 있다.[^1] LabelCodec은 모델 결과와 앱의 라벨 표현 사이의 변환을 담당하는 경계로 이해할 수 있다. 구조화된 출력도 의미상 올바른 정답을 보장하지 않으므로 검수는 여전히 필요하다.

Label Studio도 예측 가져오기와 ML Backend를 제공한다.[^2] 두 도구 모두 예측을 활용할 수 있으며 비교할 지점은 예측을 생성하는 서비스와 연결하는 방법이다.

### 외부 예측을 내부 라벨로 변환하는 계약

앞의 고양이 사진을 이번에는 객체 검출 작업에 사용한다고 하자. 아래는 실제 API 스키마가 아닌 변환을 설명하는 예시다.

```json
{"file":"cat-a.jpg","class":"Dog","box_xywh":[64,96,320,240]}
```

640×480 이미지의 픽셀 상자 [64,96,320,240]은 정규화 좌표 [0.1,0.2,0.5,0.5]가 된다. parsePredictions는 JSON, JSONL, CSV/TSV, COCO를 읽어 PredictionPlan을 구성한다. 파일명 또는 ID를 매칭하고 별칭을 정규화한 후 LabelCodec을 호출한다. 없는 항목은 unmatched, 형식 오류는 invalid에 기록한다. 마스크 세그멘테이션 예측 가져오기는 현재 지원하지 않는다. [구현](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/review/logic/prediction_import.dart).

동일 basename의 파일이 여러 폴더에 존재하면 매칭이 모호할 수 있다. 좌표 중 하나라도 1보다 크면 픽셀로 해석하는 휴리스틱도 작은 픽셀 좌표와 정규화 좌표를 완전히 구분하지 못한다. 안정적인 ID와 명시적 좌표 단위가 개선 후보가 된다.

사람이 Dog를 Cat으로 수정하고 상자 위치를 확인한 뒤 승인한다. 파일을 찾지 못한 예측은 후보에 포함하지 않고, 좌표가 잘못된 예측은 오류로 구분한다. 이 예시에서 최종 학습용 정답은 Cat과 정규화된 상자이며 최초 Dog 예측과 구별된다.

ProjectReview는 approved, needsFix, aiSuggested를 항목별로 저장한다. 표시가 없는 항목도 존재한다. 라벨 존재 여부와 승인 여부는 별개이며, 상태 모델만으로 모든 저장 경로의 승인 보호를 보장하지는 않는다. [상태 모델](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/project/project_review.dart).


![픽셀 예측에서 상대 좌표 후보 및 승인 결과로 변환](/diagrams/zae-labeler/prediction-contract.svg)

**예측의 변환과 검수** — 동일한 상자가 좌표 정규화와 클래스 수정을 거친다. 실제 호출 로그는 아니다.

## 별도의 모델 서버가 필요한가?

자체 모델을 반복 학습하고 추론한다면 ML Backend를 별도 서비스로 구성하는 방식이 자연스럽다. 반면 이미 사용 중인 AI 에이전트로 작은 PoC를 진행하려는 경우에는 모델 서버를 새로 준비하는 과정이 부담이 될 수 있다.

BYOK는 사용자가 자신의 API 키를 등록해 모델을 호출하는 방식이다. 모델 선택과 비용 관리가 가능하지만 별도 API 사용료가 발생할 수 있다. 기존 구독 기반 에이전트를 활용하는 경로도 제공하고자 한 이유는 접근성을 높이기 위해서다. 구독으로 가능한 호출 범위는 제품 정책과 사용량 제한에 따라 달라진다.

![직접 API와 MCP 브릿지 연결 경로](/diagrams/zae-labeler/agent.svg)

**[Figure 2] 두 가지 AI 연결 경로** — 공개 변경 이력을 바탕으로 단순화한 구조.

공개 변경 기록에는 Node MCP stdio 브릿지, localhost SSE/POST, Origin 제한, 브라우저 탭 연결과 조회 및 저장 도구가 포함된다.[^3] 외부 에이전트가 도구를 호출하고 브릿지가 브라우저 작업 환경과 요청을 주고받는 구조다. MCP Prompt와 Claude Code Skill은 작업 지시를 전달하는 수단이다.

두 연결 방식에서 공통으로 필요한 것은 모델이 편집기의 내부 상태를 직접 수정하지 않도록 하는 계약이다. 예를 들어 단일 분류 프로젝트에서 모델은 이미지와 허용 클래스 목록을 받아 Cat이라는 후보를 반환한다. LabelCodec의 에이전트 표현은 다음과 같다.

```json
{"class":"Cat"}
```

다중 분류라면 classes 배열, 교차 분류라면 relation, 검출이라면 정규화된 상자 목록을 사용한다. 이 표현은 저장용 LabelModel의 payload와 동일하지 않다. 변환 계층이 모드별 계약을 해석해야 기존 편집기와 외부 모델을 분리할 수 있다. 검출 좌표는 유한한 값이어야 하며 허용 오차 범위를 벗어나면 거부된다. 텍스트 구간은 원문과 위치를 대조해야 한다. 마스크 모드는 현재 이 에이전트 변환 경로에서 제외된다.

BYOK에서는 앱이 모델 API를 호출하는 주체이고, MCP에서는 외부 에이전트가 도구를 호출하는 주체다. 후자의 경우 외부 클라이언트와 Node 프로세스는 stdio로 통신하고, 브릿지는 로컬 HTTP 연결을 통해 브라우저 작업 환경에 요청을 전달한다. 예를 들어 에이전트가 현재 프로젝트의 항목을 조회하고 Cat 후보를 저장하도록 요청하는 흐름이다. 이 예는 호출 순서를 설명한 것이며 실제 도구 이름이나 실행 로그는 아니다. 브라우저가 닫히거나 다른 프로젝트가 열리면 같은 요청을 무조건 재시도해도 되는지 별도 확인이 필요하다. Origin 제한은 브라우저 요청의 출처를 제한하지만 모델의 데이터 처리 정책을 대신하지 않는다.

이렇게 생성한 후보를 사람이 검토할 때는 라벨이 존재하는지와 학습에 사용하도록 승인했는지를 구분한다. 예를 들어 100개 항목 중 80개에 AI 후보가 있고 60개를 승인했다면 라벨 생성률은 80%, 승인율은 전체 기준 60%다. 나머지 20개 후보는 미검수 또는 수정 필요 상태일 수 있다. 이는 가상의 작업량 예시이지 실제 측정 결과가 아니다. 승인된 항목만 내보내는 기능은 이 차이를 학습 데이터 구성에 반영한다.

### 자동화의 경계

로컬 브릿지를 사용한다고 해서 외부 모델로 데이터가 전송되지 않는 것은 아니다. 모델이 이미지를 분석하는 과정에서 어떤 데이터가 전달되는지, 연결이 끊겼을 때 결과가 어떻게 처리되는지 확인해야 한다. 승인된 라벨을 보호하는 정책 역시 실제 호출 경로별 검증이 필요하다.

현재 공개 변경 기록으로 구현 방향은 확인할 수 있지만 모델별 정확도, 구독 비용 절감량, 실제 작업 시간은 측정하지 않았다. 자동화의 목표는 사람이 검토할 수 있는 작업 흐름을 만드는 것이다.

[^1]: [검수 변경](https://github.com/zae-park/zae-labeler/commit/aa909e4f), [구조화 출력 및 승인 관련 변경](https://github.com/zae-park/zae-labeler/commit/6677270c).
[^2]: [Label Studio ML Backend](https://labelstud.io/guide/ml.html), [예측 가져오기](https://labelstud.io/guide/predictions.html).
[^3]: [MCP 연결 변경](https://github.com/zae-park/zae-labeler/commit/a0db647a), [후속 변경](https://github.com/zae-park/zae-labeler/commit/9d5f7680).
