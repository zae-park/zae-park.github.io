---
title: "반복되는 구현에서 추상화와 아키텍처로"
translation_key: zae-labeler-abstraction
date: 2026-12-20 12:01:30
tags: [zae-labeler, Design Patterns, Architecture]
categories: AI Research
project: zae-labeler
series: Dataset Annotation
series_order: 2
summary: 데이터 표현, 플랫폼, 저장 및 알고리즘의 책임을 분리하는 설계.
---

분류, 검출, 시계열처럼 서로 다른 데이터 편집기가 늘어날수록 파일 읽기와 항목 선택, 저장을 각각 구현하는 비용이 커진다. 필요한 기능을 먼저 구현하고 반복되는 책임을 찾아 추상화하는 접근을 택했다. 아래 단계는 현재 코드를 바탕으로 재구성한 설계 설명이며 정확한 리팩터링 연대기는 아니다.

첫 글의 예시로 돌아가 보자. 고양이 사진 100장을 분류하고 검출하는 두 프로젝트를 만든다고 하자. 처음에는 각각의 화면에서 사진을 읽고, 다음 사진으로 이동하고, 클래스나 좌표를 저장하는 코드를 작성할 수 있다. 두 프로젝트만 있다면 그리 큰 부담이 아닐 수 있지만, 세그멘테이션과 키포인트까지 추가하면 같은 수정 사항을 네 곳에 반영해야 한다. 파일을 여는 방식 하나가 바뀌었을 뿐인데 라벨 도구 전체를 테스트해야 하는 것은 이상하지 않을까?

처음부터 모든 기능을 예상해 공통 프레임워크를 설계하기보다는 필요한 편집기를 만들면서 반복되는 부분을 발견하는 방식이 더 적합했다. 예를 들어 분류와 검출에서 공통으로 필요한 것은 다음 사진의 원본이지, 클릭이나 드래그를 해석하는 로직이 아니다. 둘을 구별하고 나면 추상화할 경계가 보이기 시작한다.

## 데이터의 형태가 아니라 공통 책임을 찾기

이미지는 픽셀, 시계열은 순서가 있는 수치다. 하나의 배열로 강제하면 좌표와 시간의 의미를 잃는다. 반면 항목 식별, 읽기, 선택, 저장은 공통적이다. `UnifiedData`는 `DataInfo`와 `FileType`을 공유하면서 타입별 payload를 유지한다. `fromSeries`, `fromImageBase64` 등의 named factory는 생성 책임을 모은다. GoF Factory Method의 상속 구조와 동일하다는 뜻은 아니다.

예컨대 ECG의 1초 구간을 표현할 때는 시간 순서를 가진 값이 필요하고, 사진에서는 가로와 세로를 가진 이미지가 필요하다. 하지만 프로젝트 목록은 그 내용을 알 필요 없이 항목 이름이나 ID로 선택할 수 있어야 한다. `UnifiedData`에서 공통 메타데이터를 유지하면서 데이터 타입별 필드를 나눈 이유가 바로 이 차이다. 각 뷰어는 자신이 다룰 데이터의 의미를 유지할 수 있고, 목록 관리자는 동일한 데이터 접근 계약만 사용한다.

```dart
final series = UnifiedData.fromSeries(info: info, values: [0.1, 0.2]);
final image = UnifiedData.fromImageBase64(info: imageInfo, base64: encoded);
```

현재 nullable 필드 검증은 series/object에 textData가 동시에 존재하는 경우를 검사하지 않는다. 읽기 전용 컬렉션 뷰도 깊은 불변성을 보장하지 않는다. sealed class는 개선 후보이지 현재 구현이 아니다. [UnifiedData](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/data/unified_data.dart).

같은 방식으로 라벨 자체도 추상화할 수 있다. 단일 분류의 문자열과 검출의 상자 목록을 하나의 문자열로 변환하면 편집 시 타입 검사가 어려워진다. 실제 `LabelModel<T>`는 `dataId`, `dataPath`, `labeledAt`과 `mode`, `isLabeled`, `toPayloadJson` 계약을 공통화하고 `T`는 각 모드에 맡긴다. 단일 분류는 비어 있지 않은 문자열, 검출은 비어 있지 않은 상자 목록을 완료 조건으로 판단한다. 따라서 공통 진행률 화면은 구체적인 좌표 구조를 알 필요 없이 `isLabeled`를 호출할 수 있다. 이 값은 검수 승인과는 별개다.

```dart
// 실제 타입 관계를 간략화한 코드
abstract class LabelModel<T> {
  final String dataId;
  final T? label;
  LabelModel(this.dataId, this.label);
  bool get isLabeled;
  Map<String, dynamic> toPayloadJson();
}
```

`LabelModelConverter`가 외부 래퍼(`data_id`, `data_path`, `labeled_at`, `mode`, `label_data`)를 처리하고 서브클래스는 내부 payload만 처리한다. 예를 들어 Cat 분류와 Cat 상자는 내부 JSON이 다르지만 동일한 식별자 및 갱신 시각 규약을 따른다. 공통 저장 코드에서 모드별 필드 이름을 직접 해석하지 않아도 된다.

Cat이라는 단일 분류 정답의 저장 레코드에는 `mode`와 `label_data: {"label":"Cat"}`가 함께 들어가고, 검출에서는 `label_data`에 `boxes` 배열이 들어간다. 이 외부 래퍼가 없으면 라벨 목록에서 각각의 JSON 형태를 추측해 어떤 모델로 복원해야 할지 판단해야 한다. 반대로 내부 payload까지 강제하면 상자를 수정하는 코드가 분류에 불필요한 필드까지 고려하게 된다.

또한 상자가 없는 사진이 실제로는 잘 라벨링된 음성 샘플일 수 있다. 현재 isLabeled 계약은 비어 있지 않은 값을 중심으로 판단하기 때문에 그런 프로젝트에서는 작업 완료 상태를 별도로 관리할 필요가 있다. 공통 계약을 만들 때의 핵심은 메서드 이름을 통일하는 것보다 반환값이 각 모드에서 동일한 의미를 가지는지 확인하는 일이다. [공통 모델](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/base_label_model.dart), [생성 Factory](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/label_factory.dart).

![분류와 검출의 서로 다른 payload 및 공통 완료 판정](/diagrams/zae-labeler/model-contract.svg)

**[Figure 1] 공통 계약의 효과** — 두 라벨의 내부 구조는 달라도 각 프로젝트의 진행률 계산에는 동일한 완료 여부 계약을 사용한다. 서로 다른 프로젝트의 라벨을 합산하는 의미는 아니다. 개념적 데이터 표현이다.

## 편집 화면의 공통 골격과 모드별 동작

분류 화면에서는 숫자 키로 클래스를 선택하고, 검출 화면에서는 이미지 위에 상자를 그린다. 이 동작을 억지로 동일한 메서드 구현으로 만들 필요는 없다. 반면 프로젝트명, 저장 상태, 이전/다음 이동, 진행률, 내보내기, 화면 폭에 따른 배치는 공통이다. 실제 `BaseLabelingPage<T>`는 이 골격을 구현하고 `buildModeSpecificUI`와 `handleNumericKeyInput`을 서브클래스에 맡긴다. `buildViewer`, `zoomable`, `supportsAutoAdvance`도 필요에 따라 재정의할 수 있다. 이것이 Template Method 패턴을 적용한 구체적인 지점이다. 예를 들어 화면 폭 900 이상이면 뷰어 옆에 패널을 두고 좁으면 아래에 둔다. 새 키포인트 편집기가 이 배치 규칙을 다시 작성할 필요는 없다.

실제로 숫자 키 1을 누르는 행동을 생각해 보자. 분류 화면에서는 첫 번째 클래스를 고르는 동작이 될 수 있지만, 검출 화면에서는 이후 그릴 상자의 클래스를 지정하는 동작이 될 수 있다. 키보드 이벤트를 받을 위치와 페이지의 생명주기는 공통으로 관리해도 각각의 입력 결과까지 동일하게 처리할 필요는 없다. 화면 골격에서 이벤트를 해당 모드에 위임하면 다른 편집기 역시 동일한 탐색과 저장 UI를 사용할 수 있다.

이때 화면이 직접 파일을 읽고 라벨을 변환하기 시작하면 다시 플랫폼 분기와 저장 정책이 위젯으로 들어온다. 따라서 화면을 공통화한 다음에는 화면과 ViewModel이 어떻게 연결되는지를 정할 필요가 있었다. [공통 페이지](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/ui/pages/sub_pages/base_labeling_page.dart).

화면과 ViewModel의 조합도 별도 책임이다. `LabelingModeSpec<T>`는 의존성을 받아 ViewModel을 생성하는 함수와 그 타입의 ViewModel로 페이지를 만드는 함수를 함께 보관한다. `labelingModeSpecFor`는 exhaustive switch로 모드에 맞는 spec을 반환한다. 단일/다중 분류는 같은 spec을, 이진/다중 세그멘테이션도 같은 spec을 사용한다. 모드마다 다른 동작을 선택한다는 점에서 Strategy와 유사하지만, 런타임 플러그인 등록 방식은 아니다.

키포인트 모드를 추가하는 상황을 생각해 보자. 새 enum, LabelModel, 입력 매퍼, ViewModel, 편집 페이지를 구현하고 Factory 및 모드 선택 규칙에 연결해야 한다. 공통 페이지의 이동 버튼이나 플랫폼 파일 읽기 코드는 그대로 사용할 수 있다. 새 enum을 추가하면 exhaustive switch에서 누락을 컴파일 단계에 발견할 수 있지만 직렬화, 내보내기, 검수 및 AI 변환까지 자동으로 지원되는 것은 아니다. 모드별 확장 지점을 명시하는 것이 추상화의 실제 효과다. [모드 레지스트리](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/modes/labeling_mode_registry.dart).

## 플랫폼 차이를 인터페이스 안에 가두기

앞 글의 고양이 사진 A를 웹에서 열고, 같은 사진을 데스크톱에서도 연다고 하자. 추상화 전에는 분류 화면과 검출 화면 각각에 파일 접근 분기가 필요할 수 있다. 아래는 역사적 코드가 아니라 중복 책임을 설명하는 의사 코드다.

```dart
// Before: each editor owns platform selection
class ClassificationEditor {
  load(info) => isWeb ? readBrowser(info) : readNative(info);
}
class DetectionEditor {
  load(info) => isWeb ? readBrowser(info) : readNative(info);
}
// After: both editors delegate to the shared loader
load(info) => loader.fromDataInfo(info);
```

두 편집기에 파일 접근 정책이 각각 존재하면 브라우저 읽기 방식 변경 시 두 곳을 수정해야 한다. 공통 로더로 옮기면 변경 지점은 플랫폼 구현에 집중된다. 실제 수정 파일 수를 측정한 결과는 아니다.

웹에서는 로컬 파일의 경로 하나만 안다고 운영체제의 파일을 곧바로 읽을 수 있는 것이 아니다. 사용자가 선택한 파일이나 연결한 폴더, 브라우저의 저장소처럼 접근 가능한 경로를 사용해야 한다. 현재 WebDataLoader는 DataInfo에 들어 있는 인라인 콘텐츠를 먼저 확인하고, 폴더 연결 경로와 HTTP(S) 주소, 로컬 파일 저장소에서 읽는 경로를 구분한다. 접근할 수 없는 데이터를 빈 UnifiedData로 돌려주는 경우도 있다. 따라서 전부 흰 화면으로 보인다고 이미지에 내용이 없다고 단정할 수는 없다. 읽기 실패와 실제 빈 입력을 UI에서 명확하게 구별하는 일은 남은 개선 과제다. [웹 로더 구현](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/data/services/data_loader_web.dart).

웹과 네이티브의 파일 접근 방식은 다르다. 편집기마다 플랫폼 분기를 넣는 대신 다음 계약을 사용한다.

```dart
abstract class DataLoader {
  Future<UnifiedData> fromDataInfo(DataInfo info);
}
```

Dart conditional import는 웹과 IO 구현을 선택하고 createDataLoader가 인스턴스를 반환한다. UnifiedDataService는 이 선택을 캡슐화한다. Factory와 플랫폼 Adapter 역할로 해석할 수 있지만 런타임 Strategy 등록 구조는 아니다. [플랫폼 선택](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/data/services/data_loader.dart).

![편집기별 플랫폼 분기와 공통 로더 비교](/diagrams/zae-labeler/loader-boundary.svg)

**[Figure 2] 중복 책임의 이동** — 편집기별 플랫폼 분기를 공통 로더로 옮기는 설계 예시다.

## Repository의 책임과 비용

`DataRepository`는 프로젝트 데이터 목록과 로딩을 관리하고 `LabelRepository`는 `StorageHelperInterface`에 영속화를 위임한다.

| 변경 상황 | 변경할 책임 | 유지할 계약 |
| --- | --- | --- |
| 파일 접근 변경 | 플랫폼 로더 | `UnifiedData` 반환 |
| 저장소 변경 | `StorageHelper` | Repository 호출 |
| 새 라벨 형식 | `LabelModel` 및 변환기 | 항목 식별 |
| 마스크 개선 | 순수 계산 함수 | 편집 입력과 결과 |

`LabelRepository`에는 deprecated 검증 메서드가 남아 있다.

예컨대 A 사진의 상자를 세 개에서 두 개로 수정하면 ViewModel은 수정된 LabelModel을 저장하도록 요청하면 된다. 저장 위치가 브라우저인지 외부 저장소인지까지 결정할 필요는 없다. 다만 저장 계약이 동일하다는 것과 저장 실패가 동일하게 해석된다는 것은 다른 문제다. 기존 파일이 없어 새 라벨을 만드는 경우와, 이미 라벨이 있지만 읽기 장애가 발생한 경우를 구분해야 이후 작업에서 기존 정답을 덮어쓰는 위험을 줄일 수 있다. 단건 삭제는 전체 라벨을 읽고 필터링한 뒤 다시 저장한다. loadOrCreateLabel은 모든 예외를 초기 라벨 생성으로 처리한다. 저장소 추상화의 편의성과 I/O 비용, 장애 구분은 별개다. [Repository](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/repository/label_repository.dart).

공통 데이터 접근은 로더에서 끝나지 않는다. LabelingDataManager는 프로젝트의 DataInfo 목록과 현재 인덱스, 콘텐츠 캐시를 관리하고 라벨 상태는 ViewModel에 맡긴다. 기본 cacheSize는 16, preloadRadius는 1이다. 예를 들어 100번째 사진을 열면 현재 항목과 앞뒤 한 항목을 준비하고, 같은 ID를 동시에 요청하면 진행 중인 Future를 공유한다. 최근 사용 항목을 유지하는 LRU 정책은 오래된 콘텐츠와 렌더 캐시를 제거한다. 목록 자체는 여전히 전체 항목 수에 비례하므로 메모리 전체가 상수라는 뜻은 아니다. 이러한 책임 분리 덕분에 분류와 검출 모두 동일한 지연 로딩 정책을 사용할 수 있다. [데이터 관리자](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/view_models/labeling_data_manager.dart).

mask_tools.dart는 위젯과 저장소 없이 GridImage와 좌표를 받아 셀 집합 또는 경로를 반환한다. 따라서 UI 이벤트 없이 합성 이미지로 알고리즘을 테스트할 수 있다. LabelCodec은 외부 출력과 내부 라벨을 변환하고 PredictionPlan은 여러 입력 형식을 정규화한다. 이는 Adapter/Codec 역할이며 모드별 분기를 없앤 플러그인 구조는 아니다. [계산부](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/logic/mask_tools.dart), [Codec](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/agent/logic/label_codec.dart).

## 원본과 라벨을 분리하고 동기화하기

초기 Firebase 저장 방식은 다른 기기에서 자료에 접근할 수 있다는 장점이 있다.

데이터를 다룰 때 원본을 외부로 전송해도 되는지에 대한 고민이 있었다. 협업을 위해 모든 자료의 공유가 필요한 경우도 있지만, 개인의 간단한 PoC를 진행하는 데에도 동일한 업로드 절차를 요구하면 도구의 진입 장벽이 된다. 그래서 원본을 가능하면 사용자가 이미 가지고 있는 위치에 두고 먼저 편집 결과를 관리하는 방식으로 관심이 옮겨갔다. 단, 로컬 우선 저장이 모든 환경에서 원본의 외부 전송을 막아 주거나 여러 사람이 동시에 작업할 수 있음을 뜻하지는 않는다. 하지만 가령 로컬에 이미지 수천 장이 있고 사용자가 혼자 작업한다면 원본 전체를 복제하는 것이 반드시 필요한 것은 아니다. 이 상황은 설계의 차이를 설명하기 위한 가상 사례다.

공개 변경 이력에서는 원본과 라벨의 저장 분리, IndexedDB, 항목별 저장, 배치 동기화 및 폴더 연결로 발전한 과정을 확인할 수 있다.[^3]

브라우저 저장소 역시 같은 역할을 하는 것처럼 보여도 동작에 차이가 있다. 기존 localStorage에서는 전체 라벨을 하나의 값으로 다루는 방식이 수정 중심의 작업에 부담이 될 수 있다. IndexedDB 기반 구현에서는 projectId와 dataId로 라벨을 구분하여 항목별로 저장할 수 있다. 예를 들어 1,000장 중 A 사진의 정답만 수정했다면 항목별 저장 계약을 활용할 수 있다. 기존 데이터를 옮기는 과정에서는 이미 있는 항목을 덮어쓰지 않고 저장 개수를 확인한 후 이전 키를 정리하며, IndexedDB를 사용할 수 없거나 이전 과정이 실패한 경우에는 기존 저장소를 활용하는 경로도 있다. 개수 확인만으로 내용이 완전히 일치하거나 백업이 보장되는 것은 아니다. [웹 저장소 구현](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/platform_helpers/storage/web_local_store.dart).

![원본 업로드와 로컬 원본 유지 방식 비교](/diagrams/zae-labeler/storage.svg)

**[Figure 3] 원본과 작업 결과의 분리** — 저장 구조의 개념적 비교. 실제 동기화 범위는 환경과 구현에 따라 달라진다.

Label Studio 역시 서버 측 로컬 저장소와 외부 저장소 연결을 지원한다.[^4] 차이는 로컬 지원 여부 자체가 아니라 서버를 중심으로 작업을 구성할지, 클라이언트의 원본을 중심으로 작업할지에 있다. 후자는 원본 재연결과 브라우저 저장소의 수명, 동기화 충돌을 별도로 고려해야 한다.

### 원본 접근 비용을 계산해 보기

1,000장의 2 MB 이미지라면 원본은 2 GB, 항목당 200 byte 라벨이라면 라벨 본문은 200 KB다. 이는 가정에 따른 산술 비교이지 측정값이 아니다. 마스크에서는 비율이 달라진다. 실제 AdaptiveUnifiedDataLoader는 DataInfo를 순회해 Future.wait로 전체 데이터를 읽거나 loadOne으로 한 항목을 읽는다. 라벨과 검수 상태는 계산하지 않는다. 전체 로딩에는 동시 요청 제한이 보이지 않으므로 대량 데이터에서는 항목별 접근이 중요하다. [구현](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/data/services/adaptive_unified_data_loader.dart).

Label Studio의 XML 설정은 작업 화면 구성의 유연성을 제공하고 zae-labeler의 모드별 편집기는 다른 프로젝트에서도 같은 태스크의 편집 기능을 재사용하는 데 초점을 둔다. 원본 접근 위치, 새 편집기 추가 비용, 작업 설정의 유연성을 같은 시나리오에서 비교해야 한다. 실제 시간 비교는 아직 없다.

## 다음 편집기를 위해 남겨 둔 경계

파일 접근과 저장 방식을 바꾸어도 브러시가 어떤 셀을 선택하는지까지 수정하고 싶지는 않다. 마스크 편집 알고리즘을 개선할 때는 이미지와 사용자의 입력을 받아 어떤 영역을 반환할지 확인하고, 같은 코드로 합성 이미지 테스트를 작성할 수 있어야 한다. 이 때문에 계산 로직을 화면과 분리한 것은 단순히 클래스 구조를 정리한 것 이상의 의미가 있다.

클래스 수가 아니라 변경 범위, 실패의 격리, 독립 테스트 가능성이 중요하다. 모든 타입 차이를 숨기면 공통 계층에 조건문이 몰릴 수 있다. 타입 검증의 일관성과 저장 실패 구분, 대량 I/O는 남은 개선 과제다. 유지보수 비용 감소량은 측정하지 않았다.

다음 글에서는 이 계산 경계를 좀 더 구체적으로 살펴본다. 브러시로 수백 개의 셀을 칠하고, 비슷한 색의 영역을 찾고, 경계를 따라 마스크를 채우는 작업에서 입력 좌표가 어떻게 실제 라벨로 바뀌는지 설명한다. 공통 구조가 완성되었다고 해서 각 태스크의 편집 문제가 사라지는 것은 아니다. 오히려 태스크 특유의 문제에 더 집중할 수 있도록 만드는 것이 추상화의 목적이다.

[^3]: [저장 구조 변경](https://github.com/zae-park/zae-labeler/commit/0a08a346), [후속 변경](https://github.com/zae-park/zae-labeler/commit/d553653f). 실제 전환 당시의 장애나 성능 개선 수치는 확인하지 않았다.
[^4]: [Label Studio 저장소 연결](https://labelstud.io/guide/storage.html).
