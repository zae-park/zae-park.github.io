---
title: "From Repeated Implementations to Abstraction and Architecture"
lang: en
translation_key: zae-labeler-abstraction
date: 2026-12-20 12:01:30
tags: [zae-labeler, Design Patterns, Architecture]
categories: AI Research
project: zae-labeler
series: Dataset Annotation
series_order: 2
summary: "A design that separates responsibility for data representation, platform, storage and algorithms."
---

As editors for different data multiply, such as classification, detection and time series, the cost of implementing file reading, item selection and saving for each of them grows. I chose the approach of implementing the needed features first, then finding the responsibilities that repeat and abstracting them. The stages below are a design explanation reconstructed from the current code, not an exact chronology of the refactoring.

Let's return to the example of the first article. Say we make two projects, one that classifies 100 cat photos and one that detects cats in them. At first, we can write code in each screen that reads a photo, moves to the next one and stores the class or coordinates. With only two projects this may not be much of a burden, but once segmentation and keypoints are added, the same change has to be made in four places. Isn't it strange that the whole labeling tool has to be tested when only the way a file is opened has changed?

Rather than anticipating every feature from the start and designing a common framework, it was more suitable to discover what repeats while building the editors we needed. What classification and detection need in common, for example, is the original of the next photo, not the logic that interprets clicks or drags. Once the two are distinguished, the boundary to abstract begins to appear.

## Finding common responsibilities, not common forms of data

An image is pixels, and a time series is an ordered sequence of numbers. Forcing both into a single array loses the meaning of coordinates and time. Identifying, reading, selecting and saving items, by contrast, are common. `UnifiedData` shares `DataInfo` and `FileType` while keeping a payload per type. Named factories such as `fromSeries` and `fromImageBase64` gather the responsibility for creation. This does not mean that it is identical to the inheritance structure of the GoF Factory Method.

To represent a one-second interval of ECG, for example, we need values in time order, and for a photo we need an image with width and height. But the project list has to be able to select items by name or ID without knowing their contents. This difference is exactly why `UnifiedData` keeps common metadata while dividing fields by data type. Each viewer can keep the meaning of the data it handles, and the list manager uses only the same data access contract.

```dart
final series = UnifiedData.fromSeries(info: info, values: [0.1, 0.2]);
final image = UnifiedData.fromImageBase64(info: imageInfo, base64: encoded);
```

The current validation of nullable fields does not check for the case in which textData exists together with series/object. Nor do read-only collection views guarantee deep immutability. A sealed class is a candidate improvement, not the current implementation. [UnifiedData](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/data/unified_data.dart).

Labels themselves can be abstracted in the same way. If the string of single-label classification and the box list of detection are converted into one string, type checking during editing becomes difficult. The actual `LabelModel<T>` makes `dataId`, `dataPath` and `labeledAt`, along with the contracts `mode`, `isLabeled` and `toPayloadJson`, common and leaves `T` to each mode. Single-label classification judges completion by a non-empty string, and detection by a non-empty list of boxes. A common progress display can therefore call `isLabeled` without knowing the concrete coordinate structure. This value is separate from review approval.

```dart
// Simplified from the actual type relations
abstract class LabelModel<T> {
  final String dataId;
  final T? label;
  LabelModel(this.dataId, this.label);
  bool get isLabeled;
  Map<String, dynamic> toPayloadJson();
}
```

`LabelModelConverter` handles the outer wrapper (`data_id`, `data_path`, `labeled_at`, `mode`, `label_data`), and subclasses handle only the inner payload. A Cat classification and a Cat box, for example, have different inner JSON but follow the same conventions for identifiers and update times. Common storage code does not have to interpret field names per mode directly.

The stored record of the single-label answer Cat holds `mode` together with `label_data: {"label":"Cat"}`, and for detection `label_data` holds a `boxes` array. Without this outer wrapper, we would have to guess from each JSON shape in the label list which model to restore it to. If even the inner payload were forced to be uniform, on the other hand, the code that modifies boxes would have to take account of fields unnecessary for classification.

A photo without boxes may also in fact be a properly labeled negative sample. The current isLabeled contract is judged mainly by non-empty values, so such projects need to manage the completion state separately. What matters most when making a common contract is less unifying method names than checking that the return value has the same meaning in every mode. [Common model](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/base_label_model.dart), [Creation factory](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/label/label_factory.dart).

![Different payloads of classification and detection, and the common completion check](/diagrams/zae-labeler/model-contract-en.svg)

**[Figure 1] The effect of a common contract** — Even though the inner structures of the two labels differ, the progress of each project is computed with the same completion contract. It does not mean that labels of different projects are added together. This is a conceptual data representation.

## The common skeleton of editing screens and behavior per mode

In the classification screen, classes are chosen with number keys, and in the detection screen, boxes are drawn on the image. There is no need to force these behaviors into the same method implementation. The project name, save state, previous/next navigation, progress, export and layout by screen width, by contrast, are common. The actual `BaseLabelingPage<T>` implements this skeleton and leaves `buildModeSpecificUI` and `handleNumericKeyInput` to subclasses. `buildViewer`, `zoomable` and `supportsAutoAdvance` can also be overridden as needed. This is the concrete point at which the Template Method pattern is applied. If the screen width is 900 or more, for example, the panel is placed beside the viewer, and below it if narrower. A new keypoint editor does not have to write this layout rule again.

Think of actually pressing the number key 1. In the classification screen it can be the action of choosing the first class, but in the detection screen it can be the action of specifying the class of the boxes to be drawn next. Even if where keyboard events are received and the life cycle of the page are managed in common, the result of each input does not have to be handled identically. If the screen skeleton delegates events to the mode, other editors can use the same navigation and saving UI too.

If the screen starts to read files and convert labels directly at this point, platform branches and storage policies come back into the widgets. So after making the screen common, it was necessary to decide how the screen and the ViewModel are connected. [Common page](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/ui/pages/sub_pages/base_labeling_page.dart).

Combining a screen with a ViewModel is also a separate responsibility. `LabelingModeSpec<T>` keeps together a function that takes dependencies and creates a ViewModel and a function that makes a page with a ViewModel of that type. `labelingModeSpecFor` returns the spec that matches the mode through an exhaustive switch. Single-label and multi-label classification use the same spec, and so do binary and multi-class segmentation. It resembles Strategy in that a different behavior is chosen per mode, but it is not a runtime plugin registration scheme.

Think of adding a keypoint mode. A new enum value, LabelModel, input mapper, ViewModel and editing page have to be implemented and connected to the factory and the mode selection rule. The navigation buttons of the common page and the code that reads platform files can be used as they are. Adding a new enum value lets omissions be found at compile time by the exhaustive switch, but serialization, export, review and AI conversion are not supported automatically. Making the extension points per mode explicit is the actual effect of the abstraction. [Mode registry](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/modes/labeling_mode_registry.dart).

## Confining platform differences within an interface

Say we open cat photo A from the previous article on the web, and open the same photo on the desktop too. Before abstraction, both the classification screen and the detection screen may need a branch for file access. The following is not historical code but pseudocode that explains the duplicated responsibility.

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

If each of the two editors has its own file access policy, both places have to be modified when the way the browser reads files changes. Moved into a common loader, the point of change is concentrated in the platform implementation. This is not a result of measuring the actual number of files modified.

On the web, knowing only the path of a local file does not mean that the operating system's file can be read right away. An accessible route has to be used, such as a file the user selected, a linked folder or the browser's storage. The current WebDataLoader first checks the inline content in DataInfo, and distinguishes linked folder paths, HTTP(S) addresses and the route that reads from the local file store. In some cases it returns data it cannot access as an empty UnifiedData. So we cannot conclude that an image has no content just because everything appears as a white screen. Clearly distinguishing read failures from truly empty input in the UI remains an improvement to be made. [Web loader implementation](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/data/services/data_loader_web.dart).

File access differs between web and native. Instead of putting a platform branch in every editor, the following contract is used.

```dart
abstract class DataLoader {
  Future<UnifiedData> fromDataInfo(DataInfo info);
}
```

Dart conditional import selects the web or IO implementation, and createDataLoader returns an instance. UnifiedDataService encapsulates this choice. It can be interpreted as playing the roles of a Factory and a platform Adapter, but it is not a runtime Strategy registration structure. [Platform selection](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/data/services/data_loader.dart).

![Comparing platform branches per editor with a common loader](/diagrams/zae-labeler/loader-boundary.svg)

**[Figure 2] Moving a duplicated responsibility** — A design example that moves platform branches from each editor into a common loader.

## The responsibility and cost of a Repository

`DataRepository` manages the data list and loading of a project, and `LabelRepository` delegates persistence to `StorageHelperInterface`.

| What changes | Responsibility to change | Contract to keep |
| --- | --- | --- |
| File access | Platform loader | Returns `UnifiedData` |
| Storage | `StorageHelper` | Repository calls |
| New label format | `LabelModel` and converter | Item identification |
| Mask improvements | Pure computation functions | Editing input and result |

`LabelRepository` still has a deprecated validation method.

If the boxes of photo A are changed from three to two, for example, the ViewModel only has to request that the modified LabelModel be saved. It does not have to decide whether the storage location is the browser or an external store. That the storage contract is the same, however, is a different matter from failures being interpreted the same way. The case in which a new label is made because there is no existing file has to be distinguished from the case in which a label already exists but a read failure occurred, to reduce the risk of overwriting existing answers in later work. Deleting a single item reads all the labels, filters them and saves them again. loadOrCreateLabel handles every exception by creating an initial label. The convenience of a storage abstraction is separate from I/O cost and from distinguishing failures. [Repository](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/repository/label_repository.dart).

Common data access does not end at the loader. LabelingDataManager manages the project's DataInfo list, the current index and a content cache, and leaves the label state to the ViewModel. The default cacheSize is 16 and preloadRadius is 1. When the 100th photo is opened, for example, the current item and one item on either side are prepared, and if the same ID is requested at the same time, the Future in progress is shared. An LRU policy that keeps recently used items removes old content and render caches. The list itself is still proportional to the total number of items, so this does not mean that overall memory is constant. Thanks to this separation of responsibilities, classification and detection can both use the same lazy loading policy. [Data manager](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/view_models/labeling_data_manager.dart).

mask_tools.dart takes a GridImage and coordinates, without widgets or storage, and returns a set of cells or a path. The algorithms can therefore be tested with synthetic images without UI events. LabelCodec converts between external output and internal labels, and PredictionPlan normalizes several input formats. These are Adapter/Codec roles, not a plugin structure that has removed branches per mode. [Computation part](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/logic/mask_tools.dart), [Codec](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/agent/logic/label_codec.dart).

## Separating and synchronizing originals and labels

The initial Firebase storage approach has the advantage that the material can be accessed from other devices.

I had a question when handling data: is it all right to send the originals outside? Sometimes all the material has to be shared for collaboration, but requiring the same upload procedure even for an individual's simple PoC becomes a barrier to entry. So my interest shifted to keeping originals, where possible, in the place the user already has them and managing the editing results first. Local-first storage does not mean, however, that originals are kept from being sent outside in every environment or that several people can work at once. But if there are thousands of images on a local machine and the user works alone, for example, duplicating all the originals is not strictly necessary. This situation is a hypothetical case to explain the difference in design.

In the public change history, we can see how it developed into separate storage of originals and labels, IndexedDB, per-item storage, batch synchronization and folder linking.[^3]

Browser storage, too, may seem to play the same role but differs in behavior. With the earlier localStorage, treating all labels as a single value can be a burden for work centered on edits. In the implementation based on IndexedDB, labels can be stored per item, distinguished by projectId and dataId. If only the answer of photo A among 1,000 was modified, for example, the per-item storage contract can be used. When existing data is migrated, items that already exist are not overwritten, and the previous keys are cleaned up after the number of stored items is checked; there is also a path that uses the existing storage when IndexedDB is unavailable or the migration fails. Checking the count alone does not guarantee that the contents match completely or that there is a backup. [Web storage implementation](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/platform_helpers/storage/web_local_store.dart).

![Comparing uploading originals with keeping them local](/diagrams/zae-labeler/storage-en.svg)

**[Figure 3] Separating originals from work results** — A conceptual comparison of storage structures. The actual scope of synchronization varies with the environment and implementation.

Label Studio also supports server-side local storage and connections to external storage.[^4] The difference is not whether local storage is supported but whether work is organized around a server or around originals on the client. The latter has to consider relinking originals, the lifetime of browser storage and synchronization conflicts separately.

### Calculating the cost of accessing originals

With 1,000 images of 2 MB, the originals are 2 GB, and with labels of 200 bytes per item, the label bodies are 200 KB. This is an arithmetic comparison under assumptions, not a measurement. For masks the ratio changes. The actual AdaptiveUnifiedDataLoader traverses DataInfo and reads all the data with Future.wait, or reads one item with loadOne. It does not compute labels or review states. No limit on concurrent requests is visible in full loading, so per-item access is important for large amounts of data. [Implementation](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/data/services/adaptive_unified_data_loader.dart).

Label Studio's XML configuration provides flexibility in composing work screens, while the per-mode editors of zae-labeler focus on reusing the editing features of the same task in other projects. Where originals are accessed, the cost of adding a new editor and the flexibility of task configuration have to be compared in the same scenario. There is no actual time comparison yet.

## The boundary left for the next editor

Even if file access and storage are changed, we do not want to modify which cells a brush selects. When improving the mask editing algorithms, we should be able to check which region is returned for an image and the user's input, and to write synthetic image tests with the same code. For this reason, separating the computation logic from the screen means more than simply tidying up the class structure.

What matters is not the number of classes but the scope of change, the isolation of failures and the possibility of independent testing. Hiding every difference between types can crowd conditionals into the common layer. Consistent type validation, distinguishing storage failures and large-scale I/O remain improvements to be made. The reduction in maintenance cost was not measured.

The next article looks at this computation boundary in more detail. It explains how input coordinates turn into actual labels when painting hundreds of cells with a brush, finding regions of similar color and filling a mask along a boundary. Completing the common structure does not make the editing problems of each task disappear. Rather, the purpose of abstraction is to let us concentrate more on the problems particular to each task.

[^3]: [Storage structure change](https://github.com/zae-park/zae-labeler/commit/0a08a346), [Follow-up change](https://github.com/zae-park/zae-labeler/commit/d553653f). Failures or performance gains at the time of the actual transition were not checked.
[^4]: [Label Studio storage connections](https://labelstud.io/guide/storage.html).
