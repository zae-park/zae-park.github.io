---
title: "Automating Data Labeling with AI Agents"
lang: en
translation_key: zae-labeler-agent-annotation
date: 2026-12-20 12:03:00
tags: [zae-labeler, Data Annotation, AI Research]
categories: AI Research
project: zae-labeler
series: Dataset Annotation
series_order: 4
summary: "Separating prediction from approval, and generating labels through BYOK and MCP."
---

Once different data can be opened in zae-labeler and an editor that fits the task can be used, the next thing we want to reduce is the time a person spends labeling every item from scratch. Could we change the work so that a model or AI agent already in use is entrusted with the draft and a person reviews the result?

Say we want to separate 1,000 photos of cats and dogs, for example. If there is a classification model already trained, predictions can be brought in before choosing for each photo by hand. In object detection too, if a model generates the rough positions of rectangles, a person can concentrate on correcting wrong classes and coordinates. If the third article reduced the input needed to label one item, the goal of this one is to reduce the number of items for which a person has to make the answer from scratch.

The purpose of automation, however, is not to turn model results directly into answers. I considered a process of human review from the start. If the model predicts wrongly and the result is exported as it is, wrong data remains. If it is used to train a model, the error may be learned again. A label in the right format is not necessarily right in content either. So before thinking about how to connect a model, we first have to distinguish what is accepted as a candidate and which state means a label confirmed by the user.

## `LabelCodec` and label conversion

Showing a cat photo to the model is not enough. We have to tell it whether the task is single-label classification or object detection, which classes are allowed and what the coordinates are relative to. The label representations covered in the first article become a contract between the model and the editor here.

If a single-label classification project allows only Cat and Dog, for example, it is easier to connect to the editor if we receive a structured candidate like the following instead of the model's natural language explanation.

```json
{"class":"Cat"}
```

`class` in the agent representation is converted into `label` in the internal single-label payload. In multi-label classification, `classes` corresponds to `labels`. Cross classification uses `relation`, and detection a list of boxes in relative coordinates. This is why the common `LabelModel` contract of the second article is used instead of making a separate editor per model.

If the model generates the same box as in the first article for a 640×480 photo, the response can be composed as follows.

```json
{"boxes":[{"class":"Cat","x":0.1,"y":0.2,"w":0.5,"h":0.5}]}
```

In classification, `class` changes to the internal `label`, while detection coordinates are converted into the internal box representation. `LabelCodec` checks against the list of classes the project allows. If Dog is not on the list, it is an error, but if Cat and Dog are both allowed and Dog was returned for a cat photo, it can pass the format check. What is needed then is not stricter JSON parsing but human review.

For coordinates too, if x=0.95 and w=0.1, for example, the right edge is 1.05, which exceeds the current boundary tolerance of 0.01, so it is not valid. Coordinates within the small tolerance are limited to fit the range. If the code first handles numeric conditions that can be verified like this, the user can concentrate on judging the answer rather than fixing wrong formats.

| Task | Agent representation | Condition to verify |
| --- | --- | --- |
| Single-label classification | `class` | Allowed class |
| Multi-label classification | `classes` | Set of allowed classes |
| Object detection | `boxes` | Class and finite relative coordinates |
| Text span | `spans` | Agreement between source text and position |

Coordinates beyond the tolerance, or text positions that do not match the source, cannot be treated as normal candidates. Mask segmentation is not currently supported on this conversion path. Even if format validation is passed, whether Cat is really a cat is a separate matter of review.

With text, we meet the offset problem of the first article again. If the model sends the string "Seoul" and a span, there is a path that compares it with the actual position when the source text can be read, and, when they disagree, looks for the exact occurrence of the string specified by occurrence. Even without the source text, explicit numeric offsets can pass the numeric conditions, so agreement with the actual string is not always guaranteed. Polygons and keypoints are also within the scope of conversion, but for grid masks, AI codec support remains to be done, separately from manual editing and the image processing assistance. [LabelCodec implementation](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/agent/logic/label_codec.dart).

## Two ways to connect a model

If we repeatedly train our own model and run inference with it, operating a separate model service, like the ML Backend of Label Studio, is natural.[^2] But if even a model server has to be prepared for a small PoC, the tool becomes less accessible. So the path that calls an API directly was distinguished from the path that connects an agent already in use.

![Connection paths through a direct API and an MCP bridge](/diagrams/zae-labeler/agent-en.svg)

**[Figure 1] Two AI connection paths** — The app starts the request in a direct call, and the external agent does in MCP. Arrows show the logical direction of requests; the direction of responses and the connection setup are omitted. This structure simplifies the public change history.

### BYOK: calling a model API from the app

When users register their own API key, they can choose a model and send requests from the app. Conceptually, the current item and task conditions are passed to the model, and the structured response is converted with `LabelCodec` and saved as a candidate. The responsibilities of the model service and the editor are separated, with no need to operate a separate inference server.

It is important not to overwrite the existing answer when an API call fails or the response format does not match. This is a design requirement and does not mean that run-time verification of every error path has been completed. API charges may be incurred by the user.

When consecutive items are processed, which failures occurred matters too. The current `AutoLabelRunner` excludes approved items from the candidates at the start of a job, processes the first item first and then processes the following items in parallel with several requests. If a problem with the model or settings is revealed by the first request, sending all the requests can be avoided. After that, failures of individual items are distinguished from errors that should stop the whole job. The default concurrency is 3, limited to the range 1 to 8. Even if the user stops the job, this does not mean that requests already started are canceled immediately.

For a normal response, the parsed label is saved and the aiSuggested state recorded. These two steps are separate calls, so a failure between saving and the state change, or a change of approval by another user during the job, is not protected as a single transaction. This is why we have to check not only the model call itself but also up to which step a candidate was processed. [Auto-labeling runner](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/autolabel/logic/auto_label_runner.dart).

### MCP: entrusting work to an agent already in use

If only BYOK is provided, even users who already use a paid agent may have to bear separate API costs to try labeling. I thought this could be a barrier to entry for users who start from simple data classification or a PoC. This is why I also wanted to provide a path that can call tools within the usage of an existing subscription. A subscription does not mean unlimited calls or no additional cost, however; the actual cost and the scope of possible calls follow the policies and usage limits of the product in question.

The public change history includes a Node stdio bridge, localhost SSE/POST, Origin restrictions, browser tab connection, and tools for reading and saving.[^3] The following shows the flow of requests, not actual tool names.

```text
External agent
  → stdio: request to read an item
  → Node MCP Bridge
  → localhost HTTP: browser working environment
  ← current item and task information
External agent: analyzes the image
  → Bridge: request to save a structured label candidate
  → app: converts and processes the candidate
```

MCP Prompts and Claude Code Skills are means of conveying to the agent how to do the work. The bridge is not the model itself; it relays tool calls. If the browser connection is lost or the project changes, we have to check whether the target of the request is still right. Origin restrictions, too, do not stand in for the data handling policy of the external model. Using a local bridge does not guarantee that data passed to the model stays inside.

The actual `AgentToolHandler` has `list_projects`, `get_project`, `list_items`, `get_item`, `set_label`, `set_labels` and others. If the agent chooses a detection project from the project list, for example, it checks the available classes and label format with `get_project` and finds item IDs with `list_items`. After retrieving the actual image with `get_item`, it sends the box analyzed by the model to `set_label` along with that ID. There are also paths that reduce the size of images or limit text on retrieval, so we must not assume that the whole original is provided to the model.

To process several items, requests of up to 200 items each can be made with set_labels. This is not a transaction in which all items succeed at once; it saves individual results and returns the failed items. The agent therefore has to check the failed IDs again. Approval is also checked against the project information at the time of the request, so conflicts when several people edit at once are not resolved either. In the end, the core of the design is less the fact that MCP is used than that the app's contract limits the scope of the information the agent can read and the candidates it can save. [Agent tool implementation](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/agent/logic/agent_tool_handler.dart).

## Importing predictions already generated

Not every prediction has to be generated in the app. Results inferred with a separate model in another environment can also be used as label candidates. `parsePredictions` reads JSON, JSONL, CSV/TSV and COCO, matches the items and composes a `PredictionPlan`.

If the pixel box in a 640×480 image is [64,96,320,240], the relative coordinates are [0.1,0.2,0.5,0.5]. File names or IDs are matched, aliases and coordinates are normalized, and then `LabelCodec` is called. Items that do not exist are separated as `unmatched` and wrong formats as `invalid`.

![Conversion from a pixel prediction to a relative coordinate candidate and an approved result](/diagrams/zae-labeler/prediction-contract.svg)

**[Figure 2] Conversion and review of a prediction** — A hypothetical case in which coordinates are normalized while the box position is kept, and a person corrects Dog to Cat.

If the same basename exists in several folders, matching can be ambiguous.

If `a/cat.jpg` and `b/cat.jpg` are in the same project, for example, to which photo should a result imported only under the name `cat.jpg` be applied? Even if the predicted value itself is right, it becomes a wrong answer if its target is wrong. So if data IDs can be kept along with the results in the training and inference stages, it is more stable than relying on file names alone. On import, the results of matching and conversion are first made into a plan and divided into normal candidates, matching failures and format errors, so they can be reviewed before being saved.

A choice is also needed when new predictions are merged with data a person has already labeled. The current applyPredictionPlan skips items already labeled if overwrite is off, and excludes approved items even if overwrite is on. When a candidate is saved, it is marked with the aiSuggested state and passed on as the next item for review. The heuristic that interprets coordinates as pixels if any one of them is greater than 1 also cannot completely distinguish small pixel coordinates from relative ones. Stable IDs and explicit units are candidate improvements. [Prediction import implementation](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/review/logic/prediction_import.dart).

## Correcting and approving generated candidates

If AI classified a cat as Dog, having generated a candidate is different from having obtained an answer. A person has to correct it to Cat and approve it.

![Example of an AI prediction and a person's correction and approval](/diagrams/zae-labeler/review-en.svg)

**[Figure 3] Separating prediction from approval** — A hypothetical case in which a wrong prediction is corrected and then approved.

`ProjectReview` manages `approved`, `needsFix` and `aiSuggested` per item, and there are also items with no mark. Whether a label exists is separate from whether it is approved. The public change history includes exporting approved items and protecting approvals.[^1] The state model alone does not mean that protection has been verified on every save path.

The direct API, the agent and file import seen above are different input paths, but their results meet in two things: the internal `LabelModel` and the review state. A candidate and `aiSuggested` can be recorded for an item whose prediction succeeded, `needsFix` for an item that needs correction, and `approved` for an item a reviewer has confirmed. Even for the same Cat label, whether it stays subject to review or is exported as an approved result depends on the stage at which it was confirmed.

If a project holds 60 approved and 20 unapproved items, for example, using the option to export only approved items narrows the scope to labels in the approved state. approvedOnly in the actual LabelExporter filters by approval and then connects to the export logic, and the default labeledOnly condition is applied too. This does not mean that every export is approved-only by default. Users have to decide the criterion for the data to be exported and choose the options they need. [Label export implementation](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/features/label/export/label_exporter.dart).

If 80 of 100 items have AI candidates and 60 were approved, the generation rate is 80% and the approval rate over the whole is 60%. The remaining 20 candidates need review. This is a hypothetical example of workload, not an actual performance measurement. [Review state model](https://github.com/zae-park/zae-labeler/blob/fd4298409d782de906f2a2efeef737e11bd3938e/zae_labeler/lib/src/core/models/project/project_review.dart).

Actual accuracy per model, working time, API costs, recovery from connection failures and protection of approvals have to be verified in separate experiments.

## Manual editing and AI automation in one working environment

We can classify all 1,000 cat photos by hand, or bring in the predictions of an existing model and review them. When marking the region of an object, we can paint it directly with a brush, or use an editing tool that finds regions of similar color. Even if the tools needed differ with the work, it should be possible to check and modify the same originals and labels. This is why the AI connection was not built as an automation tool separate from the existing editors but as a way to generate label candidates that a person can open and modify.

The higher the level of automation, the more important it becomes to check how data is read and in which state it is stored. Review in which several people take part at once, version tracking of originals and labels, and comparison of cost and working time per model still need to be verified further. What zae-labeler aims for is not a service that presupposes a particular purpose of use or that does away with labeling itself. It is a general-purpose environment for viewing and labeling data, in which users can check various data directly, choose the editing and automation methods that suit their work, and manage the results through to review.

[^1]: [Review change](https://github.com/zae-park/zae-labeler/commit/aa909e4f), [Changes to structured output and approval](https://github.com/zae-park/zae-labeler/commit/6677270c).
[^2]: [Label Studio ML Backend](https://labelstud.io/guide/ml.html), [Importing predictions](https://labelstud.io/guide/predictions.html).
[^3]: [MCP connection change](https://github.com/zae-park/zae-labeler/commit/a0db647a), [Follow-up change](https://github.com/zae-park/zae-labeler/commit/9d5f7680).
