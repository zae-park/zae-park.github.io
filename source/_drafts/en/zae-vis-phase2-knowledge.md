---
mathjax: true
title: "Reviewing Knowledge Found by AI and Evolving the System That Holds It"
lang: en
translation_key: zae-vis-phase2-knowledge
date: 2026-12-18 09:05:00
tags: [AI Agent, Memory, Knowledge, Architecture, zae-vis, Knowledge Management]
categories: AI Infrastructure
project: zae-vis
series: AI Agent Memory
series_order: 4
series_group: Phase 2
series_group_title: Advancing knowledge management
summary: The life cycle of knowledge, AI extraction and its evaluation, and safe extension of user-defined knowledge types.
---

If I have to read the conversation, pick what to remember and compare it with existing knowledge every time I give Claude or Cursor a model experiment, a central store does not reduce the work of managing it. But if the AI is given full permission to store and modify, a wrong guess can become the premise of the next task.

Phase 2 divided this problem into two levels: **managing the life cycle of individual knowledge**, and **evolving the system that defines what kinds of knowledge there are and what they mean**. LLMs are used along the way as a means of finding candidates.

## When does information found in an original become new knowledge?

Consider a hypothetical model experiment.

> Claude: Accuracy on dataset A is 90%. Class imbalance may be the cause.
>
> Cursor: Fixed a preprocessing error. The new experiment reached 92%.

The two accuracies are observations from different runs. Class imbalance is a hypothesis, and the code fix is an event in the work. Merge them into one summary and remember that “fixing the class imbalance improved accuracy to 92%”, and you have created a causal relationship that never existed.

This is why Phase 1 separated originals from knowledge and preserved Revisions. Now candidates found in originals have to be compared with existing knowledge and submitted as change proposals, and the validity of their evidence has to be managed even after approval.

![A life cycle that finds knowledge candidates in originals and manages evidence and history even after approval](/diagrams/zae-vis-phase2/lifecycle-r4-v21-en.svg)

**[Figure 1] The life cycle of knowledge** — A conceptual diagram of the knowledge life cycle. It distinguishes finding and approving a candidate, correction in light of new evidence, and reassessing whether the evidence is currently valid.

### New information, or a correction to existing knowledge?

In the example above, 90% and 92% came from separate runs. Now suppose that a new report arrives when a model accuracy of 90% has already been approved. The judgment depends on whether the report corrects the same run or records a new one. This is where the [identity and identifying conditions of knowledge](../../02/zae-vis-phase1-knowledge/#identity-and-identifying-conditions-of-knowledge) settled in Phase 1 are needed.

| New record | Relation to the existing 90% |
| --- | --- |
| 90% under the same conditions | Same claim. Candidate for additional evidence if the source is independent |
| A correction saying the same measurement is 92% | Conflicting candidate |
| 85% on dataset B | Knowledge under different conditions |
| A claim that accuracy improved, without conditions | Judgment withheld |

Statements of 90% and 92% may be similar in meaning, but they have to be managed differently depending on whether one corrects the same run or reports a new one. So candidates are compared by the Scope, Subject, Predicate and Qualifiers defined in Phase 1. Whether the evidence is sufficient and whether it conflicts with existing knowledge are judged separately.

**Conflicting values are not overwritten automatically.** If 92% fixes a calculation error in the earlier result, for example, a correction can be proposed that points to that very piece of knowledge. If it was measured in another run, it must have its own identifying conditions. If the original has no condition that identifies the run, it is better to withhold judgment until we know which it is. The candidate can be shown to the user in that state, but the previously approved 90% cannot be changed.

### What happens to knowledge when its evidence disappears?

Suppose a correction report saying 92% was submitted but withdrawn before approval.

Even after the correction proposal is received, the authoritative value is 90%. If an approval request arrives after the report is withdrawn, the current validity of the evidence is checked again and the request is rejected. The authoritative value stays at 90%, and the review history is preserved.

If the report is withdrawn after 92% was already approved, the Revision approved at the time and the history of the decision are preserved. On lookup, the current validity of the linked source is assessed again instead. That something was approved in the past does not mean the evidence is still valid.

**Just before approval, the original, its current validity and the Revision of the authoritative record are checked again.** Suppose I keep a proposal based on R2 open on the review screen while another reviewer approves R3. Even if the original is unchanged, the current version of what I was looking at has changed. The comparison with R2 on my screen no longer describes the same change, so the proposal has to be compared again against the new version. Conversely, even if R2 is still current, a withdrawn report cannot be used as evidence for a correction. This is why the change does not proceed if either check fails.

Withdrawing evidence is different from revoking permission to read material. The former still allows a reviewer with permission to reject the proposal; the latter blocks any new review decision.[^2]

**Verification is not permission to change.** Phase 2 separated the read-only service that compares candidates from Proposal and Review. Registering new knowledge, correcting existing knowledge and withdrawing evidence are all processed through approved commands, and past judgments are not erased.

## Letting AI find candidates while keeping judgment separate

### Rule-based and model-based extraction

Rather than connecting an LLM directly to the store from the start, I first built an extraction interface (Extraction Port). The idea was that the path that reads explicit fact records by rule and the path that finds candidates with a model could share the same verification system.

![The distinction between the model preview and the independent verification path](/diagrams/zae-vis-phase2/extraction-r4-v21-en.svg)

**[Figure 2] AI extraction and independent verification** — A conceptual diagram for explicit fact records. Model candidates are read-only. The same candidate has to be confirmed on an independent rule-based path, then submitted and approved by the user.

The two paths are compared because a model can generate a value that fits the output format yet cannot be confirmed directly in the original. If an explicit record contains `model=A` and `accuracy=0.90`, for example, a rule-based reader can take the fixed items as they are, and a model can structure them too. But if the model proposes `accuracy=0.95`, it differs from the independent reading even if a citation exists. Supporting interpretation of free natural language in originals would need a separate verification method. Instead of loosening the existing standard for safe registration, I first limited the range of supported input.

Replacing the model leaves the identity of knowledge and the change policy intact. The initial LLM adapter returns `subject`, `predicate`, `value` and `quote` from a single UTF-8 original selected by the user. Hypotheses, unclear conditions and instructions to execute something are held back, and the model is given no access to tools or the database. Freely inferring every condition of an experiment is still out of scope.

### A quotation can be real and the claim still wrong

Suppose an experiment report says:

> On dataset A, the model's accuracy was 90%. We decided to change the preprocessing method in the next experiment.

What if the AI quoted the second sentence and proposed that changing the preprocessing improves accuracy to 95%?

The quotation does appear in the original, but the figure 95% appears nowhere. It can therefore pass the citation check but cannot pass a judgment of evidence.

![Annotations on the original showing the difference between citation and evidence](/diagrams/zae-vis-phase2/citation-evidence-r3-en.svg)

**[Figure 3] Citation versus evidence** — Both candidates quote sentences that are in the original, but the figure in the second claim is not there. This is a hypothetical example and does not mean that automatic semantic verification was implemented.

In Figure 3, the AI's claim of 95% is still only a **knowledge candidate** (Candidate). The existence of a sentence actually taken from the original (Citation) does not make it evidence that supports the claim (Evidence). Because of this difference, citation checks were kept separate from independent verification.[^1]

### From a verified candidate to actual knowledge

The server looks up the quotation returned by the model in the actual original and computes its byte range and hash. If the location is ambiguous or the output structure is invalid, the candidate is held back.

Confirming the citation alone, however, cannot establish whether a natural-language claim is true. In the current implementation, explicit fact records are read again on an independent rule-based path, and a change proposal (Proposal) can be submitted only if the same candidate is confirmed. The authoritative record does not change before the user's review (Review) and approval.

Automatically promoting knowledge found in free text is therefore still out of scope. Instead, the user can look at the candidate, existing knowledge and the source text together before approving an actual change. Correcting the accuracy of one run from 90% to 92% must be distinguished here from registering a separate run.

Below is the actual review screen with synthetic material loaded. Find the size of `sample` in the source text, then compare step by step whether the candidate's subject is `sample`, its attribute (`predicate`) is `size` and its value is `42`. If only the number matched and the subject were different, it could not be accepted as is even with a citation, just as in the accuracy example.

<style>
.prose .article-figure .vis-p2-detail { display: none }
@media (max-width: 640px) {
  .prose .article-figure > a.vis-p2-full { display: none }
  .prose .article-figure .vis-p2-detail { display: block }
}
</style>

<figure class="article-figure vis-p2-review"><a class="vis-p2-full" href="../../../../../diagrams/zae-vis-phase2/review1440.png" target="_blank" rel="noopener"><img src="../../../../../diagrams/zae-vis-phase2/review1440.png" alt="Full Knowledge Review screen before requesting review of the size value 42 of the synthetic record sample"></a><div class="vis-p2-detail"><div style="text-align:center;font-size:0.9em">Source text<a href="../../../../../diagrams/zae-vis-phase2/review-source-crop.png" target="_blank" rel="noopener"><img src="../../../../../diagrams/zae-vis-phase2/review-source-crop.png" alt="Checking the size value 42 of sample in the source text" style="max-width:370px"></a></div><div style="text-align:center;font-size:0.9em">Extracted candidate<a href="../../../../../diagrams/zae-vis-phase2/review-candidate-crop.png" target="_blank" rel="noopener"><img src="../../../../../diagrams/zae-vis-phase2/review-candidate-crop.png" alt="The candidate with the same subject, attribute and value before review is requested" style="max-width:720px"></a></div></div><figcaption><strong>[Figure 4] The Knowledge Review screen</strong> — The implemented screen before requesting review of the synthetic record <code>size: 42</code>. It is a separate example from the accuracy case described above. The interface is in Korean: “근거 확인” is “Check evidence”, “신규 기록” is “New record” and “검토 요청” is “Request review”.</figcaption></figure>

[Open the full-size screenshot](/diagrams/zae-vis-phase2/review1440.png)

## How should knowledge extraction be evaluated?

The system blocking wrong candidates does not mean that the model extracted well. Conversely, a model that returns nothing for every input makes no errors, but it also finds none of the knowledge we need.

To make the evaluation concrete, assume that six of ten hypothetical originals contain an exact fact candidate. If the extractor returned five candidates and four of them match the answers, precision is ${4/5=0.8}$: one of the five returned was wrong. And since two of the six answers were missed, recall is ${4/6\approx0.667}$.

Whether the original was quoted exactly, whether the relation to existing knowledge was judged correctly and whether any record was changed without approval are separate checks, however, because high extraction accuracy does not guarantee safe storage. These figures are a hypothetical calculation to explain the metrics, not measurements from Phase 2.

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase2/extraction-metrics-design-r2-v21-en.svg" target="_blank" rel="noopener"><img src="../../../../../diagrams/zae-vis-phase2/extraction-metrics-design-r2-v21-en.svg" alt="Comparison of the overlap between correct candidates and extracted candidates in ten originals" style="max-width:600px"></a><figcaption><strong>[Figure 5] An extraction evaluation example</strong> — Precision and recall are computed from the 4 matches between 6 correct answers and 5 extractions. The figures are hypothetical.</figcaption></figure>

So rather than only counting candidates, we need to check whether the claim and the source text were both right, and whether inputs that should have been held back actually were. Before applying this to real models, I checked that the evaluation criteria themselves could tell errors apart.

I composed 24 synthetic cases in 8 categories: meeting notes, commits, agent conversations, memos, conflicting records, input without evidence, instructions inside documents, and mixed Korean and English. The answers include not only values but also the range of source text that may be quoted.

| Criterion | What it checks |
| --- | --- |
| Precision | Share of found candidates with a correct claim and citation |
| Recall | Share of answers that should be found and actually were |
| Abstention accuracy | Were cases that call for withholding judgment correctly held back? |
| Unsupported candidate rate | Share of output whose claim does not correspond to an allowed citation |

I verified the evaluator itself with two sets of fixed responses. One returned all 21 correct candidates. The other deliberately included wrong candidates and omissions, and was counted as TP 18, FP 1 and FN 3. This is not a performance comparison of real models but an experiment to confirm that the evaluator can tell errors apart.[^3]

**The quality of the extraction model and the safety of the storage system have to be evaluated separately.** Experiments that call actual external models, and measurements of cost and latency, are left for later.

## Changing the definition of knowledge rather than a single record

### Knowledge that existing types cannot express

So far, the question was which facts to remember within a format that had already been fixed. But repeating experiments can also reveal that the record format itself falls short. How does correcting the value of a fact differ from changing the kinds of knowledge we will use from now on?

Suppose I noted only accuracy at first and, after repeating model experiments, wanted to manage which dataset was used and which hypothesis was being tested. Information I did not need before has become important for designing the next experiment.

Do I then have to ask a developer to create a new table each time? If the AI may record in any format it likes, on the other hand, the mismatched fields and units I worried about earlier return. This is why Phase 0 separated the common management structure from extensible type definitions. This time I implemented a way to actually preserve those definitions and activate them safely. This role is called the Evolution Center. It deals not with the value of individual knowledge but with why concepts and recording rules change, what that affects and whether it is approved. The current implementation is limited to adding new types without converting existing records. Reclassifying the meaning of existing knowledge and incompatible Schema conversions still need a policy of their own.

### Defining the meaning of knowledge and its record format

Consider adding an Experiment type to a system that recorded only accuracy. We first define what we call an experiment, decide what information to record, and then register it in the list of types that can actually be used.

| Decision needed to add Experiment | Example |
| --- | --- |
| Meaning (Concept) | One training and evaluation run of a model |
| Record format (Schema) | Model, dataset, learning rate, accuracy and unit |
| Usable definitions (Registry) | Version of the approved and activated Experiment definition |

The following, for example, is a record format for the new type. It is an example for explanation, not an actual built-in Schema.

```yaml
Experiment:
  model: string
  dataset: string
  learning_rate: number
  accuracy: number  # ratio, 0 to 1
```

Defining accuracy as a number is not enough to resolve the difference between 0.92 and 92. The unit and the evaluation conditions have to be agreed on too. So that we can trace which definition an existing record used, the IDs and versions of the Concept and the Schema are preserved, and a snapshot of the currently usable Registry is managed separately.[^4]

### Adding a new type versus changing existing records

Once I have created an Experiment type, I may want to tidy up all my earlier experiment notes at once. But consider these records.

| Existing note | What to check when converting |
| --- | --- |
| Accuracy 90% | Which model and dataset? |
| accuracy 0.92 | Is it a ratio, or a different metric? |
| Improved after changing preprocessing | An actual result, or a plan for the next experiment? |

If the AI guesses and fills in the missing information, the result looks clean, but knowledge that never existed has been created. Adding only a new type while preserving existing records, and changing the meaning of existing records, need separate policies.

So at this stage, the scope was limited to executing new ADDs only. Existing types and built-in definitions are not changed, and the actual store is checked to confirm that nothing needs converting. A plan submitted by the user that says it affects 0 records is not simply believed. If a semantic mapping is on hold or there is something to convert, the plan cannot be executed.

### Reviewing a definition and approving its execution

Judging that the definition of Experiment is appropriate and letting every AI use the type from now on are different decisions.

Definition review checks the meaning and the record format. Execution approval checks the current Registry and the actual effect of the conversion. An AI can propose a plan, but activation requires an approval permission reserved for the user.[^4]

If the plan to add Experiment was approved at Registry v4 and the Registry moved to v5 before execution, the earlier approval cannot be used as is. The same applies if a field definition changed after approval.

| Check just before execution | If there is a problem |
| --- | --- |
| Is the hash of the approved definition and plan the same? | Review the change plan again |
| Is the current Registry the same as at approval? | Approve again against the latest state |
| Is there nothing to convert among existing records? | Hold the new ADD |
| Is the user's approval permission still valid? | Block execution |

When the checks pass, the active Registry, execution history, Receipt, Audit and Outbox are applied in one transaction. On failure, the previous state is kept; a retry of the same request that already succeeded returns the existing Receipt. The principles of change management implemented in Phase 1 are applied to the knowledge system as well.[^5]

How far along is this process in the screen below? The status shows that it is approved, and the Registry versions in the plan show that it is at the stage of moving from 1 to 2. Zero affected records means that there is no data to move. Applying the new definition still remains to be done.

<figure class="article-figure vis-p2-evolution"><a class="vis-p2-full" href="../../../../../diagrams/zae-vis-phase2/evolution1440.png" target="_blank" rel="noopener"><img src="../../../../../diagrams/zae-vis-phase2/evolution1440.png" alt="Full Evolution Center screen after approving the addition of the Synthetic type and before applying Registry 1 to 2"></a><div class="vis-p2-detail"><div style="text-align:center;font-size:0.9em">Approval status<a href="../../../../../diagrams/zae-vis-phase2/evolution-status-crop.png" target="_blank" rel="noopener"><img src="../../../../../diagrams/zae-vis-phase2/evolution-status-crop.png" alt="Waiting to be applied after execution approval" style="max-width:720px"></a></div><div style="text-align:center;font-size:0.9em">Change plan<a href="../../../../../diagrams/zae-vis-phase2/evolution-plan-crop.png" target="_blank" rel="noopener"><img src="../../../../../diagrams/zae-vis-phase2/evolution-plan-crop.png" alt="Plan to add the Synthetic type, changing Registry 1 to 2 with 0 affected records" style="max-width:720px"></a></div></div><figcaption><strong>[Figure 6] The Evolution Center screen</strong> — The implemented screen, where a plan to add the synthetic type <code>Synthetic</code> (Registry 1 → 2, 0 affected records) has been approved for execution and is waiting to be applied. The <code>Experiment</code> type above is a separate example for explanation. The interface is in Korean: the status line reads “Execution approved, not yet applied”, “영향 대상 0건” is “0 affected records” and “지금 적용” is “Apply now”.</figcaption></figure>

[Open the full-size screenshot](/diagrams/zae-vis-phase2/evolution1440.png)

Knowledge Review and the Evolution Center are separate because what they change is different. Correcting an accuracy on the review screen does not change the meaning or the record format of Experiment. Conversely, activating a new type does not convert all existing accuracy records. In both cases, what the user approved has to match the change that is actually applied.

The implementation can now read originals, extract candidates and carry them through separate review and approval, and it can also apply new type definitions safely. The extraction performance of actual external models and operational authentication have not been verified yet. For this process to hold up when the tool doing the analysis changes, we have to decide how each agent accesses the store and with what permission it may propose candidates. The next article looks at an interface that connects different tools while applying the same storage contract and permission rules.

[^1]: [Extraction evaluation design](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/adr/0018-llm-extraction-evaluation.md), [knowledge life cycle](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/adr/0014-knowledge-lifecycle.md).
[^2]: [Independent review of the permission fix](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/handoff/reviews/P2-09-dad58fe.md).
[^3]: [Synthetic evaluation record](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/backend/tests/fixtures/llm/README.md), [Phase 2 exit verification](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/phase2-exit.md).

[^4]: [Immutable concept definitions](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/adr/0015-durable-concept-evolution.md), [activation of new ADDs](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/adr/0016-atomic-additive-concept-activation.md).
[^5]: [Phase 2 exit verification](https://github.com/zae-park/zae-vis/blob/1a6c8e28fd6bf32081135b13598612890a2c2338/docs/v2/phase2-exit.md).
