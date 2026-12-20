---
title: "반복 구현에서 추상화로: 라벨링 도구의 디자인 패턴"
date: 2026-12-20 12:01:30
tags: [zae-labeler, Design Patterns, Architecture]
categories: AI Research
project: zae-labeler
series: Dataset Annotation
series_order: 2
summary: 데이터 표현, 플랫폼, 저장 및 알고리즘의 책임을 분리하는 설계.
---

필요한 기능을 먼저 구현하고 반복되는 책임을 찾아 추상화하는 접근을 택했다. 아래 단계는 현재 코드를 바탕으로 재구성한 설계 설명이며 정확한 리팩터링 연대기는 아니다.

## 1. 데이터의 형태가 아니라 공통 책임을 찾기

이미지는 픽셀, 시계열은 순서가 있는 수치다. 하나의 배열로 강제하면 좌표와 시간의 의미를 잃는다. 반면 항목 식별, 읽기, 선택, 저장은 공통적이다. UnifiedData는 DataInfo와 FileType을 공유하면서 타입별 payload를 유지한다. fromSeries, fromImageBase64 등의 named factory는 생성 책임을 모은다. GoF Factory Method의 상속 구조와 동일하다는 뜻은 아니다.

```dart
final series = UnifiedData.fromSeries(info: info, values: [0.1, 0.2]);
final image = UnifiedData.fromImageBase64(info: imageInfo, base64: encoded);
```

현재 nullable 필드 검증은 series/object에 textData가 동시에 존재하는 경우를 검사하지 않는다. 읽기 전용 컬렉션 뷰도 깊은 불변성을 보장하지 않는다. sealed class는 개선 후보이지 현재 구현이 아니다. [UnifiedData](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/data/unified_data.dart).

## 2. 플랫폼 차이를 인터페이스 안에 가두기

웹과 네이티브의 파일 접근 방식은 다르다. 편집기마다 플랫폼 분기를 넣는 대신 다음 계약을 사용한다.

```dart
abstract class DataLoader {
  Future<UnifiedData> fromDataInfo(DataInfo info);
}
```

Dart conditional import는 웹과 IO 구현을 선택하고 createDataLoader가 인스턴스를 반환한다. UnifiedDataService는 이 선택을 캡슐화한다. Factory와 플랫폼 Adapter 역할로 해석할 수 있지만 런타임 Strategy 등록 구조는 아니다. [플랫폼 선택](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/data/services/data_loader.dart).

## 3. Repository의 책임과 비용

DataRepository는 프로젝트 데이터 목록과 로딩을 관리하고 LabelRepository는 StorageHelperInterface에 영속화를 위임한다.

| 변경 상황 | 변경할 책임 | 유지할 계약 |
| --- | --- | --- |
| 파일 접근 변경 | 플랫폼 로더 | UnifiedData 반환 |
| 저장소 변경 | StorageHelper | Repository 호출 |
| 새 라벨 형식 | LabelModel 및 변환기 | 항목 식별 |
| 마스크 개선 | 순수 계산 함수 | 편집 입력과 결과 |

LabelRepository에는 deprecated 검증 메서드가 남아 있다. 단건 삭제는 전체 라벨을 읽고 필터링한 뒤 다시 저장한다. loadOrCreateLabel은 모든 예외를 초기 라벨 생성으로 처리한다. 저장소 추상화의 편의성과 I/O 비용, 장애 구분은 별개다. [Repository](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/repository/label_repository.dart).

## 4. 알고리즘과 외부 모델의 경계

mask_tools.dart는 위젯과 저장소 없이 GridImage와 좌표를 받아 셀 집합 또는 경로를 반환한다. 따라서 UI 이벤트 없이 합성 이미지로 알고리즘을 테스트할 수 있다. LabelCodec은 외부 출력과 내부 라벨을 변환하고 PredictionPlan은 여러 입력 형식을 정규화한다. 이는 Adapter/Codec 역할이며 모드별 분기를 없앤 플러그인 구조는 아니다. [계산부](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/logic/mask_tools.dart), [Codec](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/agent/logic/label_codec.dart).

## 5. 추상화의 성공 기준

클래스 수가 아니라 변경 범위, 실패의 격리, 독립 테스트 가능성이 중요하다. 모든 타입 차이를 숨기면 공통 계층에 조건문이 몰릴 수 있다. 타입 검증의 일관성과 저장 실패 구분, 대량 I/O는 남은 개선 과제다. 유지보수 비용 감소량은 측정하지 않았다.
