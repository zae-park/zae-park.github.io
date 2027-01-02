---
title: "An Architecture for Knowledge That Changes and Grows"
lang: en
translation_key: zae-vis-phase0-evolution
date: 2026-11-29 09:02:00
tags: [Ontology, Schema, AI Agent, Human-in-the-loop, zae-vis, Knowledge Management]
categories: AI Infrastructure
project: zae-vis
series: AI Agent Memory
series_order: 2
series_group: Phase 0
series_group_title: Finding the problem and designing for it
summary: Managing change when the meaning of knowledge and the rules for recording it shift.
---

In the previous article, I divided the memory an AI needs into six perspectives. But settling on perspectives for looking at memory does not settle every kind of knowledge I will want to record in the future. Should I have to change the code every time I need a new kind?

## Why new knowledge types are needed

Say I am customizing a model and want to track its performance on each dataset and how it changes with the hyperparameters. I might want to add a new knowledge type called Experiment.

Of course, experiment management tools already exist. Looking at MLflow, Weights & Biases (W&B) or Neptune can show what information is needed to manage experiments.

MLflow's run records, W&B's comparison of metrics and hyperparameters, and Neptune's visualization of experiment records are each a good reference for thinking about what to keep.[^1] This does not mean zae-vis has to reimplement a separate experiment management tool.

What I want, though, is not simply to connect one of these services to zae-vis. When a model's performance drops, I would like to find in my own knowledge not only the training conditions at the time but also why I chose them, which hypothesis I was trying to test and what I concluded from the result. Then, the next time I ask Claude or Cursor to design an experiment, it might not have to repeat conditions that already failed.

![Concept of connecting records from experiment tracking tools or direct runs to personal knowledge and using them to design the next experiment](/diagrams/zae-vis-phase0/evolution-experiment-knowledge-r6-v21-en.svg)

**[Figure 1] Turning experiment records into knowledge** — A structure for remembering results together with the reasoning behind them and using both in the next experiment. Connecting external tools is only one possible means.

## Using the same storage rules for different content

But do I have to change the database structure and reorganize existing data every time I add a type? If so, I might find creating an Experiment layer such a chore that I never record anything at all.

On the other hand, if I store knowledge as flexible JSON for the sake of extensibility, won't its consistency break down one day, making analysis harder or lowering the quality of the knowledge?

Suppose two AIs recorded the accuracy of the same experiment like this.

| Item | Claude | Cursor |
| --- | --- | --- |
| Dataset | `dataset: "A"` | `data: "A"` |
| Accuracy field | `accuracy` | `metrics.acc` |
| Stored value | `0.95` | `95` |

If I later ask for experiments with an accuracy of at least 90%, everything from field names to units has to be checked. Couldn't types be added freely while records of the same type follow a fixed format?

Whether I am storing a working rule or an experiment result, I also need its source, revision history, scope and permissions. The same goes for the problem of several AIs editing at once, which I considered in the previous article. There is no reason to rebuild this management for every new type.

![An example in which working rules, design decisions and the new Experiment type follow the management principles of the same Stable Core](/diagrams/zae-vis-phase0/evolution-stable-core-r1-v21-en.svg)

**[Figure 2] Shared management principles** — What is recorded differs for each kind of knowledge, but the way sources, revision history and the like are managed is shared.

So I decided to **separate the content of knowledge from the way knowledge is managed**. Common management principles such as unique IDs, sources, revision history, scope, permissions, change records and transactions live in a Stable Core, while the information each type needs is defined separately. The six kinds of memory from before were also kept as initial classifications and perspectives for lookup, not as a fixed number of tables or types.

The common principles are separate from the fields of each type because they change over different ranges. Changing how the accuracy of an experiment is recorded is no reason to change who may read the originals or what happens when two AIs edit the same record at once. Conversely, if the user revokes read access to a project, that change has to apply to design decisions and working rules as well as to Experiment. Creating an independent table for each type may make field validation and lookup convenient, but common policy then tends to spread across the tables. If type definitions are managed separately under a common contract, a new type means looking first at its definition and the scope of validation, while the common policy is reused.

This way, when I want to add Experiment, I can define the dataset as a reference to existing material and accuracy as a number between 0 and 1. If a Typed Registry lists each type's ID, fields, validation rules, version, relations and display, the same rules can be applied whichever AI writes the record. Of course, a record in the right format is not necessarily a correct experimental result.

Ultimately, **I would like to handle a new kind of memory simply by defining the knowledge type I need myself, or by asking an AI to draft it.** In the initial design, the registry is managed in code and changes to it are reviewed. A user-facing editor is a later direction.

## If the record format changes, how do we read older data?

But can we know from the beginning everything an experiment needs? I might record only accuracy at first and later want to compare performance across datasets. If I add a dataset field at that point, what should happen to the records I already have?

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase0/evolution-f3-r2-en.svg" target="_blank" rel="noopener"><picture><source media="(max-width: 640px)" srcset="../../../../../diagrams/zae-vis-phase0/evolution-f3-r2-mobile-en.svg"><img src="../../../../../diagrams/zae-vis-phase0/evolution-f3-r2-en.svg" alt="Over time, the stored record of K-014 and the Stable Core are preserved, and only the new view shows dataset as unknown"></picture></a><figcaption><strong>[Figure 3] A change of record format</strong> — The stored format of the hypothetical record <code>K-014</code> is left as it is. Only the new view shows <code>dataset: null</code>. The Stable Core maintains the ID, source, revision history, scope and permissions.</figcaption></figure>

Instead of overwriting existing records in the new format, I decided to give record formats versions too. Older records are preserved together with the format of their time, and an optional field added by the new format can be read as an unknown value (`null`) when it is missing.

Suppose an existing experiment record contains only `accuracy=0.9` as its measurement. If a `dataset` field is added later to distinguish evaluations on different datasets, the existing record has no value for it. Filling the blank with Dataset A is not a schema change; it is inventing a new fact. If the old definition is preserved and `dataset` is added only to the new one, past records can be interpreted by the rules of their time. To convert existing records, we have to separate those whose dataset can be confirmed in the original logs from those where it cannot. For example, we cannot compare `accuracy: 0.90` in the old Schema v1 with `dataset: A, accuracy: 0.92` in the new v2 and say that performance improved, because we do not yet know whether the two records used the same dataset. Showing the field as blank for the older version is a way of making this uncertainty visible. A user confirming the dataset in the original and correcting the record, and the system creating a new field, must also be treated as separate changes. This is a hypothetical design example, not the result of an actual migration. It is why a change that simply adds a type has to be kept apart from one that alters the meaning of existing knowledge.

Remembering the results of an experiment is, however, different from running, cancelling or retrying one. The latter has to manage its own execution state and permissions, so it needs a separate object (ExperimentRun) and execution rules. I decided to distinguish extending the types of knowledge from extending the program's features.[^2]

## When the format changes, and when the concept itself changes

So far, either I wanted to record a new kind of knowledge or the items to record had changed. But couldn't my understanding of a concept I thought I already knew change as well?

For example, suppose I first used Agent for AI services themselves, such as Claude or ChatGPT. Later, as I designed a coding Agent and a testing Agent to cooperate within a single service, the concept of Agent I had been using no longer described them well.

Do I then have to reorganize the knowledge I recorded under Agent in the past?

- Keeping the existing meaning may make the new concept hard to express.
- Changing the definition may cause past records to be read with the new meaning.
- Splitting it into two concepts may leave records that do not clearly belong to either.
- If I do not understand it well enough yet, postponing the decision is also an option.

If I split it into two concepts, AI service and acting worker, a record of using Claude can be told apart from a record of a testing Agent checking code. But for a record that says only “Agent settings changed”, it is hard to know which side it belongs to.

![Of three records containing the same word Agent, two mean an AI service and an acting worker respectively, and the meaning of the third is uncertain](/diagrams/zae-vis-phase0/evolution-concept-records-r6-en.svg)

**[Figure 4] One word, different meanings** — The context of two records tells us which sense of Agent is meant. For the remaining one there is not enough evidence to decide, so its classification is put on hold.

In the Experiment example, what changed was the Schema: which items are recorded, and in what form. Here it is the Ontology that changed: what counts as the same concept. This is hard to solve just by adding a field or changing a name.

So I decided to keep a unique ID and a revision history of the definition for concepts as well. To split a meaning, we define a new concept and review how existing records connect to it. For example, a record saying “switched from Claude to Cursor” can be linked to the sense of changing services, while “the Agent failed the test” may be closer to a worker acting with a model. Forcing even records that cannot be judged from the text alone into one side attaches the wrong meaning to search results. It must be possible to keep the existing link and leave them as unclassified or under review. The aim is to reflect today's understanding without losing what older records meant.[^3]

| Change | Schema | Ontology |
| --- | --- | --- |
| Subject | Record format | Meaning and relations of concepts |
| Example | Adding a dataset field | Splitting the meaning of Agent |
| Past records | Missing values stay unknown | Review the meaning at the time and the links |

## Who may change the definition of knowledge?

But will I notice every moment when a new type is needed, or when an existing concept has to be redefined?

If similar records pile up while I run several model experiments with Claude, couldn't Claude be the one to suggest creating a knowledge type called Experiment? If I am using the word Agent in a different sense than before, it could also ask whether the concept I defined earlier is the same as the one I am talking about now.

If it only asked “Shall I change the meaning of Agent?”, though, I think I would find it hard to decide. I would want to see which records prompted the question, and how earlier records would be affected if I kept the definition or split it into two concepts.

So I decided to call the role that gathers such change proposals, compares the existing definition with the new meaning and reviews the effects and alternatives the **Evolution Center**. What matters more than any particular screen is that the user can decide how the knowledge system changes.

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase0/evolution-f5-r2-en.svg" target="_blank" rel="noopener"><picture><source media="(max-width: 640px)" srcset="../../../../../diagrams/zae-vis-phase0/evolution-f5-r2-mobile-en.svg"><img src="../../../../../diagrams/zae-vis-phase0/evolution-f5-r2-en.svg" alt="An example in which the user compares two uses of Agent and splits the concept into execution environment and acting worker"></picture></a><figcaption><strong>[Figure 5] The role of the Evolution Center</strong> — An example in which the user compares the existing definition with a new meaning and decides to split the concept. It does not imply automatic reclassification.</figcaption></figure>

Of course, being asked every time Claude and Cursor phrase something slightly differently would be tiring too. It would be better to distinguish simple differences in wording from changes in meaning, and to leave decisions about changing a meaning or splitting a concept to me, keeping the existing definition until then.

And what if another AI added a new record while I was reviewing three records on screen and approving the change? What I approved was the plan I looked at, not permission to change later records as well.

Suppose that, with three records under review, the user approved linking records A and B to the new concept and putting record C on hold. If a fourth record, D, is then added and all four are converted under the same approval, a change the user never saw is carried out. If the plan fixes its list of targets and its conversion rules, we can identify what was approved. But the Revision of the originals may also have changed in the meantime, so the state at the time of execution has to be checked as well as the approval.

So I decided to check that the plan at approval, the plan just before execution and the versions of the related records all match. If they differ, the change is reviewed again; if it fails, the existing data must stay as it was. Simple duplicate input or low-risk changes allowed by policy can be handled automatically, but changing a meaning, or splitting or merging concepts, needs my judgment.[^4]

At first I only wanted to add one knowledge type called Experiment. On reflection, the problem was that I cannot know now which fields I will take an interest in or how I will work. The memory I build up with AI should be able to develop along with that. At the same time, I would not want my past decisions, or the meaning of what I recorded, to change without my knowing.

In Phase 0, I checked format changes for some fields in Python. I did not implement editing of user-defined types, integration with external experiment tools, automatic detection of change, splitting of meanings and data migration, or an interface for reviewing changes. Implementing these requires first managing reliably under which ID and version existing knowledge is preserved and who may change each record, because adding a new knowledge type should itself be handled as one reviewed change. The next article looks at Phase 1, which implemented this common foundation as an actual SQLite store and rules for processing commands.

[^1]: [MLflow Tracking documentation](https://mlflow.org/docs/latest/ml/tracking/), [W&B documentation](https://docs.wandb.ai/support), [W&B Sweeps example](https://docs.wandb.ai/fr/models/ref/sdk-coding-cheat-sheet/sweeps), [Neptune's legacy experiment tracking documentation](https://docs-legacy.neptune.ai/about/). This comparison is reference material added for this article. It does not mean that an integration or a tool selection was validated in Phase 0.

[^2]: [Design for extending knowledge types](https://github.com/zae-park/zae-vis/blob/53881e6e62312f1d1711a8788b1a6d7424559b04/docs/v2/adr/0002-schema-evolution.md). Objects that need their own execution state and permissions require separate development.

[^3]: [Concept change design](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md), [Phase 0 Python tests](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/backend/spikes/phase0/test_phase0.py).

[^4]: [Screen design](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/frontend-spec.md), [concept change and approval policy](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/concept-evolution.md). The approved plan's hash and the related versions are verified; changes to core permissions and execution code require development review.
