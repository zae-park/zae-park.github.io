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

라벨링 도구를 만든 이유는 연구마다 반복되는 데이터 준비 시간을 줄이기 위해서였다. 편집기를 재사용할 수 있게 되었다면 다음으로 줄이고 싶은 것은 사람이 모든 항목을 처음부터 라벨링하는 시간이다. 이미 사용 중인 모델이나 AI 에이전트에게 초안을 맡기고, 사람은 그 결과를 검토하는 방식으로 작업을 바꿀 수 있을까?

## AI에게 라벨링을 맡기기 위한 조건

모델에게 고양이 사진을 보여주는 것만으로는 충분하지 않다. 단일 분류인지 객체 검출인지, 허용된 클래스가 무엇인지, 좌표의 기준이 무엇인지 알려줘야 한다. 첫 번째 글에서 다룬 라벨 표현이 여기서는 모델과 편집기 사이의 계약이 된다.

예를 들어 단일 분류 프로젝트에서 Cat과 Dog만 허용한다면 모델의 자연어 설명 대신 다음과 같은 구조화된 후보를 받는 편이 편집기에 연결하기 쉽다.

```json
{"class":"Cat"}
```

### LabelCodec: 모델의 응답을 편집 가능한 라벨로

에이전트 표현의 class는 내부 단일 분류 payload의 label로 변환된다. 다중 분류에서는 classes와 labels가 대응한다. 교차 분류는 relation, 검출은 상대 좌표의 상자 목록을 사용한다. 모델마다 별도의 편집기를 만들지 않고 두 번째 글의 공통 LabelModel 계약을 활용하는 이유다.

| 태스크 | 에이전트 표현 | 검증할 조건 |
| --- | --- | --- |
| 단일 분류 | class | 허용 클래스 |
| 다중 분류 | classes | 허용 클래스 집합 |
| 객체 검출 | boxes | 클래스와 유한한 상대 좌표 |
| 텍스트 구간 | spans | 원문과 위치의 일치 |

좌표의 허용 오차를 벗어나거나 원문과 맞지 않는 텍스트 위치는 정상 후보로 취급할 수 없다. 마스크 세그멘테이션은 현재 이 변환 경로에서 지원하지 않는다. 형식 검증을 통과해도 Cat이 실제로 고양이인지는 별도의 검수 문제다. [LabelCodec 구현](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/agent/logic/label_codec.dart).

## 모델을 연결하는 두 가지 방법

자체 모델을 반복 학습하고 추론한다면 Label Studio의 ML Backend처럼 별도 모델 서비스를 운영하는 방법이 자연스럽다.[^2] 하지만 작은 PoC를 위해 모델 서버까지 준비해야 한다면 도구의 접근성이 떨어진다. 그래서 직접 API를 호출하는 경로와 이미 사용 중인 에이전트를 연결하는 경로를 구분했다.

![직접 API와 MCP 브릿지 연결 경로](/diagrams/zae-labeler/agent.svg)

**두 가지 AI 연결 경로** — 직접 호출에서는 앱이, MCP에서는 외부 에이전트가 요청을 시작한다. 공개 변경 이력을 단순화한 구조다.

### BYOK: 앱에서 모델 API를 호출하기

사용자가 자신의 API 키를 등록하면 앱에서 모델을 선택하고 요청을 보낼 수 있다. 개념적으로는 현재 항목과 태스크 조건을 모델에 전달하고, 구조화된 응답을 LabelCodec으로 변환해 후보로 저장하는 흐름이다. 모델 서비스와 편집기의 책임을 분리하면서도 별도 추론 서버를 직접 운영할 필요가 없다.

API 호출이 실패하거나 응답 형식이 맞지 않는 경우에는 기존 정답을 덮어쓰지 않는 것이 중요하다. 이는 설계상 요구이며 모든 오류 경로의 실행 검증을 완료했다는 뜻은 아니다. API 사용료는 사용자에게 발생할 수 있다.

### MCP: 이미 사용 중인 에이전트에게 작업을 맡기기

구독 중인 에이전트로도 라벨링을 시도할 수 있다면 별도 API 비용이 진입 장벽이 되는 상황을 줄일 수 있다. 다만 실제 비용과 호출 가능 범위는 해당 제품의 정책 및 사용량 제한에 따른다.

공개 변경 이력에는 Node stdio 브릿지, localhost SSE/POST, Origin 제한, 브라우저 탭 연결 및 조회·저장 도구가 포함된다.[^3] 다음은 실제 도구 이름이 아닌 요청 흐름을 나타낸 것이다.

```text
외부 에이전트
  → stdio: 항목 조회 요청
  → Node MCP Bridge
  → localhost HTTP: 브라우저 작업 환경
  ← 현재 항목과 태스크 정보
외부 에이전트: 이미지 분석
  → Bridge: 구조화된 라벨 후보 저장 요청
  → 앱: 변환 및 후보 처리
```

MCP Prompt와 Claude Code Skill은 에이전트에게 작업 방법을 전달하는 수단이다. 브릿지는 모델 자체가 아니라 도구 호출을 전달한다. 브라우저 연결이 끊기거나 프로젝트가 바뀌면 요청의 대상이 여전히 맞는지 확인해야 한다. Origin 제한 역시 외부 모델의 데이터 처리 정책을 대신하지 않는다.

## 이미 생성한 예측 결과를 가져오기

모든 예측을 앱에서 생성할 필요는 없다. 연구 과정에서 별도 모델로 추론한 결과도 라벨 후보로 활용할 수 있다. parsePredictions는 JSON, JSONL, CSV/TSV, COCO를 읽고 항목을 매칭해 PredictionPlan을 구성한다.

640×480 이미지에서 픽셀 상자가 [64,96,320,240]이라면 상대 좌표는 [0.1,0.2,0.5,0.5]다. 파일명 또는 ID를 매칭하고 별칭과 좌표를 정규화한 뒤 LabelCodec을 호출한다. 없는 항목은 unmatched, 잘못된 형식은 invalid로 분리한다.

![픽셀 예측에서 상대 좌표 후보 및 승인 결과로 변환](/diagrams/zae-labeler/prediction-contract.svg)

**예측의 변환과 검수** — 상자 위치를 유지하면서 좌표를 정규화하고 사람이 Dog를 Cat으로 수정하는 가상 사례다.

동일 basename이 여러 폴더에 있으면 매칭이 모호할 수 있다. 좌표 중 하나라도 1보다 크면 픽셀로 해석하는 휴리스틱도 작은 픽셀 좌표와 상대 좌표를 완전히 구분하지 못한다. 안정적인 ID와 명시적 단위가 개선 후보가 된다. [예측 가져오기 구현](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/review/logic/prediction_import.dart).

## 생성된 후보를 학습용 정답으로 만들기

AI가 고양이를 Dog로 분류했다면 후보를 생성했다는 사실과 정답을 확보했다는 사실은 다르다. 사람이 Cat으로 수정하고 승인해야 한다.

![AI 예측과 사람의 수정 및 승인 예시](/diagrams/zae-labeler/review.svg)

**예측과 승인 분리** — 잘못된 예측을 수정한 뒤 승인하는 가상 사례다.

ProjectReview는 approved, needsFix, aiSuggested를 항목별로 관리하며 표시가 없는 항목도 존재한다. 라벨 존재 여부와 승인 여부는 별개다. 공개 변경 이력에는 승인 항목 내보내기와 승인 보호 기능이 포함된다.[^1] 상태 모델만으로 모든 저장 경로의 보호가 검증된 것은 아니다.

100개 항목 중 80개에 AI 후보가 있고 60개를 승인했다면 생성률은 80%, 전체 기준 승인율은 60%다. 나머지 후보 20개는 검토가 필요하다. 가상의 작업량 예시이며 실제 성능 측정은 아니다. [검수 상태 모델](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/project/project_review.dart).

## 자동화의 목표와 남은 검증

이 구조의 목표는 모델을 하나 더 만드는 것이 아니라, 이미 있는 모델과 에이전트를 공통 라벨 계약에 연결해 사람이 반복하는 작업을 줄이는 것이다. 실제 모델별 정확도, 작업 시간, API 비용, 연결 실패 시 복구와 승인 보호는 별도의 실험으로 검증해야 한다. 로컬 브릿지를 사용해도 모델에 전달되는 데이터가 외부로 나가지 않는다는 보장은 없다.

[^1]: [검수 변경](https://github.com/zae-park/zae-labeler/commit/aa909e4f), [구조화 출력 및 승인 관련 변경](https://github.com/zae-park/zae-labeler/commit/6677270c).
[^2]: [Label Studio ML Backend](https://labelstud.io/guide/ml.html), [예측 가져오기](https://labelstud.io/guide/predictions.html).
[^3]: [MCP 연결 변경](https://github.com/zae-park/zae-labeler/commit/a0db647a), [후속 변경](https://github.com/zae-park/zae-labeler/commit/9d5f7680).
