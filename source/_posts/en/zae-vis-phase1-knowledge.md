---
title: "How Several AIs Can Safely Manage the Same Knowledge and Task State"
lang: en
translation_key: zae-vis-phase1-knowledge
date: 2026-12-02 09:01:00
tags: [AI Agent, Memory, Handoff, Concurrency, SQLite, Data Portability, Backup, zae-vis, Knowledge Management]
categories: AI Infrastructure
project: zae-vis
series: AI Agent Memory
series_order: 3
series_group: Phase 1
series_group_title: Building the foundation
summary: Identifying and changing knowledge, handing off tasks and handling concurrency, and exploring and preserving records.
---

In the previous articles, I designed a way for different AIs to share knowledge and memory and for the structure of that knowledge to change over time. But once I pictured several AIs actually writing to the same space, another set of problems appeared.

Suppose I gave Claude a model experiment and then, when its usage limit ran out, handed the work to Cursor. Claude suspected class imbalance in the dataset, while Cursor found a preprocessing error. If both judgments are remembered, which should the next experiment refer to? What if a request Claude sent earlier arrives late? What if a save succeeded but the response never came, and the same request is sent again?

![Three problems faced by Claude and Cursor as they continue one experiment](/diagrams/zae-vis-phase1/knowledge-conflict-layout-en.svg)

**[Figure 1] Three problems of shared work** — Three concerns that arise when memory is shared. The model experiment is a hypothetical situation for explanation, not a test of an actual tool integration.

Sharing memory alone does not seem to be enough. In Phase 1 of zae-vis, my personal work-logging tool, I implemented a structure in which the same knowledge and task state can be recorded and changed safely.

Since different judgments can be drawn from the same record, we first have to decide what to treat as one piece of knowledge. Next comes who may change a record and under what conditions, and finally whether those relations hold when something goes wrong while records are being stored or moved.

## When do we consider records the same knowledge?

### Separating originals from verified knowledge

The simplest approach would be to save the sentences the two AIs left as Markdown. But when a search later finds the sentence `class imbalance is the cause`, it is hard to tell whether it is a verified conclusion or a hypothesis not yet tested. Summarizing it a little further may even erase the distinction.

So events that happened (Event), files and experiment logs (Artifact), specific versions of those files (ArtifactVersion) and knowledge to be reused (KnowledgeAsset) are stored separately. Originals are preserved, and what was interpreted from them can be submitted as a separate knowledge candidate. Which part of which material was quoted is also linked through a provenance relation (Provenance).

![Distinguishing observation from inference in an experiment log and creating a knowledge candidate with evidence](/diagrams/zae-vis-phase1/knowledge-evidence-layout-v21-en.svg)

**[Figure 2] Originals and knowledge candidates** — Preserving an original is different from trusting the claims it contains.

But does a linked source make something a fact? Even if the log file Claude quoted really exists and its content has not changed, whether we can conclude from that log that class imbalance caused the drop in performance is a separate question.

So the following judgments were kept apart.

- Does the source exist, and can it be looked up?
- Is the original that was checked the same as the current file content?
- Does the original actually support the claim?
- Did the user approve registering this knowledge?

Approving registration is not treated as meaning that the evidence still to be checked has been verified. [^1]

### Identity and identifying conditions of knowledge

There is another problem before memory can be stored. The following are hypothetical model experiment records.

| Record | Dataset | Model | Accuracy |
| --- | --- | --- | ---: |
| First measurement | A | v1 | 90% |
| Correction of an error in the same measurement | A | v1 | 92% |
| Separate measurement | B | v1 | 85% |
| Separate measurement | A | v2 | 95% |

Judged by sentence similarity alone, these are all similar knowledge. But the last two records do not modify the first; each has to be preserved independently. Conversely, if the first measurement was wrong and was corrected, its relation to the existing record must not be lost.

We need a criterion for telling whether knowledge is the same. The implementation compares the scope the knowledge belongs to (Scope), its subject (Subject), its attribute (Predicate) and additional conditions (Qualifiers) together. Even for the accuracy of model v1, for example, a value measured on dataset A and one measured on B have different conditions. And even under the same conditions, experiments run independently of each other have to express an experiment identifier as a separate condition.

Explicit conditions like these cannot, of course, automatically recognize expressions that mean the same thing, such as “accuracy” in two languages. What is implemented now is a deterministic comparison of structured conditions; merging semantic duplicates is dealt with later.

Assume, for example, that the first measurement and its correction use the same `run_id=R1` and the separate evaluation uses `run_id=R2`. The subject of the first record is `model-v1`, its attribute is `accuracy` and its conditions are `dataset=A` and `run_id=R1`. Correcting the value from 0.90 to 0.92 can create a new Revision under the same identifying conditions. Even if retraining model v1 on the same A happened to give 0.92, it is a different run if it is `R2`. Only by deciding first what the identifying items are can we avoid mishandling similar search results as duplicates or corrections. This `run_id` is an example to explain the identification policy and does not mean a built-in experiment tracking feature.

### When knowledge is valid, and when it was recorded

Now consider a change in a project's evaluation dataset. Say A was used until November 30, B was to be used from December 1, and it had already been decided to change to C from December 5.

When assigning the next experiment on December 2, it would be a problem to pass on C, the most recently registered decision. But if the older decisions are erased, it becomes hard to understand the results of experiments from that time.

![The periods in which evaluation datasets A, B and C apply, and the value valid on December 2](/diagrams/zae-vis-phase1/knowledge-validtime-layout-en.svg)

**[Figure 3] When knowledge applies** — The last registered change is C, but the value that actually applies on December 2 is B. Hypothetical example.

So each piece of knowledge is given a stable ID, and as revisions of its content (Revision) are added, a pointer to the current revision is maintained. The time during which it actually applies (Valid Time) is stored separately. Looking up the latest revision and looking up a specific valid time are different requests. Because earlier revisions are not overwritten, the data from before a change can be looked up too.

Reading the value that applied on a past date is, however, different from reproducing only the information the system knew at the time. The latter has to take into account when things were recorded (Transaction Time), and complete lookup as of a past point is still later work.

Suppose that on December 3 it was corrected that dataset B had actually started on December 2. Asking, by current knowledge, which dataset was valid on December 1 is different from asking for the value the server knew on December 1 itself. The former concerns when something applies; the latter also fixes the time of recording. At this stage, I cannot claim to have implemented complete queries over both time axes.

### When the value or storage format of knowledge changes

In the earlier design, I hoped that new knowledge types could be added without development work. At the same time, accepting all data as free-form JSON could cost consistency.

In this implementation too, I added Semantic Schema v2 so that values once expressed only as strings can be expressed as numbers or Booleans, with units and additional conditions recorded optionally. The existing v1 is kept as it is, and unknown format versions are rejected.

- A Revision of knowledge is the history of changes to the same knowledge.
- A Schema Version is the format each record has to follow.
- A DB Migration Version is the history of changes to the physical SQLite storage structure.

When the DB structure changes, earlier SQL and checksums are kept and changes are applied in sequence. If one fails midway, both the structural change and the record of applying it are cancelled. What matters is that user data already stored does not have to be rewritten without good reason.

I have not completed a feature that lets AI freely create and activate new types or automatically reclassify past knowledge. What this stage built is the foundation that preserves the identity and history of existing knowledge even when such changes happen.

## When knowledge and task state are changed at the same time

### Concurrent edits and the Revision check

Assume that Claude and Cursor read the same revision and proposed different changes. What should happen if Cursor's change is applied first while the user is reviewing Claude's proposal? The revision I reviewed is no longer the current one, and approving it as is could overwrite the other change.

On approval, the expected revision is compared with the actual current revision, and only if they match are the new revision and the current pointer changed together. This is handled by Compare-and-Swap (CAS). If they differ, the change is reviewed again. Adding evidence to the same fact is also distinguished from cases where the content itself conflicts. Removing a source has to be approved as an explicit correction or withdrawal, and past sources are preserved.

The actual tests confirmed conflicts with outdated change requests, full rollback when an error was injected during approval, retention of the history of archived knowledge, and lookup of future validity periods.[^2]

Preserving revisions of knowledge, though, is a different problem from transferring the right to change current work. If Claude is still in the middle of modifying code, we have to decide not only which records to show Cursor but also whose save requests to allow.

### The right to change a task, and handing it off

Suppose, then, that Claude wrote the following just before using up its limit.

> Suspected class imbalance and modified the preprocessing code. Next, run a reproduction test under the same evaluation conditions. Do not mark as complete before testing.

This note is useful for continuing the work. But a search might still return it after Cursor has already run the test and fixed the error. Search results must not determine the current state of progress.

So I decided to manage the current state of a task (Task) separately from past records. Its goal, stage, assignee, next action, blockers and completion criteria are preserved as revisions (Revision), and the current revision can be looked up directly.

To block requests that arrive late after a handoff, we have to distinguish not only the version of the task's content but also the validity period and generation of the permission.

A summary written at the moment of handing over also becomes outdated if the work changes in the meantime. Other changes can occur between preparing a handoff and actually accepting it.

So there is a Checkpoint that points to a specific revision of the task. Instead of leaving only a summary, it fixes the task ID and revision number and links the versions of the deliverables checked at the time and of approved project knowledge.

When a handoff request (Offer) is sent, there must be a Checkpoint for the current revision. On acceptance, the current revision and the right to work are checked again, so an outdated handoff is not applied as is if the state changed after the summary was written.

It might seem enough to change the current assignee from Claude to Cursor and check that the agent sending a save request is the assignee. But when Claude's limit resets, I want to give the work back to Claude. Then the earlier Claude and the current Claude have the same name.

Nor is there any guarantee that the assignee will keep working. This is why we need a Lease, which grants the right to work for a limited time and can be extended if necessary. An expiry time alone, however, can hardly identify every delayed request created before ownership changed.

So a number is assigned that increases each time ownership is acquired or handed over. It is called a Fencing Token (Fence). Each request includes this number, which is checked against the current permission.

![A timeline in which requests with an old Fence are rejected even after the assignee returns in the order Claude, Cursor, Claude](/diagrams/zae-vis-phase1/handoff-roundtrip-layout-en.svg)

**[Figure 4] Task handoff and change of permission** — The assignee is Claude again, but the number 1 it first received differs from the current number 3. The numbers are hypothetical.

The three answer different questions.

- Revision: Has the task content stayed unchanged since I read it?
- Lease: Is the current right to work still valid?
- Fence: Was this request created after the current ownership was obtained?

An expired Lease causes writes to be rejected, but the task is not automatically completed or passed to a new assignee. The procedure for regaining permission is later work.

Say the task is now at Revision 2 and the Fence the new assignee received after the handoff is 8. The earlier assignee may read the new revision, and the new assignee may be looking at an older view. Checking only one of the values would miss one of the first two requests. The numbers in the table are in the order Revision, Fence.

| Request | Numbers | Verdict |
| --- | --- | --- |
| Earlier assignee | 2 / 7 | Rejected (permission) |
| Earlier revision | 1 / 8 | Rejected (version) |
| Both current | 2 / 8 | Passes both conditions |

The last row does not mean that the save was permitted either. If the Lease has expired, the assignee is different or other conditions required by the command are not met, the change cannot be made.

Now suppose two requests arrived almost at the same time. Both can read the same current revision at first. If checking and saving are handled separately, both may believe they succeeded.

On acceptance of a handoff, the recipient's current write permission, the assignee, the Lease, the expected Revision and Fence, and the Checkpoint are all checked again within the same storage boundary. The new assignee and Lease, the increased Fence and revision, the successor Checkpoint and the result of the handoff are written together in a single SQLite writer transaction.

Using independent SQLite connections in two threads, I tested accepting the same handoff again and racing acceptances of different handoffs. I also confirmed that when an error was raised just before saving the handoff state, the task, its revision and the Checkpoint were cancelled together.[^3]

When giving earlier work to Cursor, evidence that the tests passed matters more than a simple answer of “done”. When a completed state is stored, too, it has to be checked that every completion criterion set at the start has passed, and the versions of the referenced deliverables must be resolvable.

In an integration test over actual local HTTP, synthetic agent A started the task at revision 3 and handed it to B. B took over at revision 4, updated the state and completed it at revision 6 with evidence linked. I also confirmed that requests from the earlier assignee and requests with an outdated revision or Fence were each rejected.[^4]

The response to a successful handoff request reflects the new task Revision and the generation of ownership. The new assignee can consult the summary in the earlier checkpoint while composing later requests from the latest state and numbers. Conversely, the server rejecting a request from the earlier assignee does not stop that agent from modifying local files. This implementation does not automatically block a Git workspace or the execution of an actual Claude session. What is protected now is the task state in zae-vis. To carry on each AI's code changes and execution safely as well, the actual connection has to be designed along with it.

One more problem remains. What if the request to accept the handoff actually succeeded but Cursor never received the response? Accepting the same handoff again must not create a new revision. Now we have to think about making the request itself take effect only once.

## Why a successful save is not the same as a successful response

### Retries and idempotency

Say Cursor saved an experiment result but did not receive the server's response. Saving again must not register the same experiment twice. One might first think of hashing the request content to check for duplicates. But two independent experiments giving the same accuracy is no reason to merge them into one.

What if, then, the AI assigned a number identifying one logical execution when it asks to save? A request resent because no response came uses the same number as before, and a request meant as a new execution uses a new one.

This number is called an Idempotency Key. It ensures that the effect of a command is not applied repeatedly even if the same command is delivered several times. The server leaves the result of the first execution as a Receipt (a record of the result of processing).

![The sequence in which a request repeated with the same key returns the existing result](/diagrams/zae-vis-phase1/command-retry-layout-en.svg)

**[Figure 5] Handling duplicate requests** — A retry does not start new work; it becomes a way to check the result of the work first requested.

What if different content is sent with the same key? If the first request asked for handoff permission for 900 seconds and the second changed it to 899, they must not be treated as the same command. In this case, the hashes of the request content are compared and it is judged a conflict.

Different models may have used the same request number by chance, and one agent may use the same number in different projects. So the earlier Receipt is found using the requester (Actor), the exact scope of work (Scope), the kind of command (Operation) and the Key together.

**Having requested a result before does not mean it can still be seen now.** The current requester's permission is checked first, and only then is the Receipt looked up. Instead of the actual source text, the Receipt holds the target ID, the revision and a reference to the result, and read permission is checked separately when material is read through that reference.

- The same scope, key and content return the existing Receipt.
- The same scope and key with different content are rejected as a conflict.
- A different Actor or Scope is identified as a separate request.
- If current permission has been revoked, looking up the Receipt again is also rejected.

### Transactions and atomicity

What would happen if the actual data change and the Receipt were stored separately? If the server stopped just before saving the Receipt, after the handoff state had changed, it would be hard to find out whether the earlier request succeeded even when the same key is sent again later.

Recording the Receipt as successful first and then failing to change the actual state would be even worse. So the state change and the recording of its result have to go into the same SQLite transaction.

![A structure in which the actual change, the Receipt, the change record and the follow-up event are committed or rolled back together](/diagrams/zae-vis-phase1/command-atomic-layout-en.svg)

**[Figure 6] Storing a change atomically** — Processing happens at a common command boundary so that no state remains in which only one of the four items was saved.

Instead of the knowledge store and the Task store each opening their own transaction, a common CommandService provides a single connection. After obtaining the writer lock with SQLite's `BEGIN IMMEDIATE`, it evaluates the current permissions and the server time. Because the Lease may have expired while waiting for the lock, validation does not use a time from before the lock.

The response is sent after the actual change, the Receipt, the change record (Audit) and the follow-up event (Outbox) have all been committed. If an internal error occurs, everything is rolled back. A proposal explicitly rejected by the user is a normally recorded business result and differs from an execution cancelled by an exception. A separate policy for keeping long-term records of failed commands has not been implemented yet.[^5]

Suppose, for example, that when a task handoff completes, the screen or the search index has to reflect the new state. Notifying such follow-up features can fail independently of the DB change. If the DB transaction succeeded and the notification failed, it has to be sent again.

So I applied a Transactional Outbox, which stores the events to be processed afterward in the same DB. Claim, by which a consumer takes an event to process, and ACK, which confirms that processing is complete, are managed separately. Because the connection may drop during processing and the ACK may not be stored, the event can be delivered again after a certain time.

The important point is that preventing commands from being applied twice inside SQLite is different from guaranteeing exactly one execution in every external service. At present, local delivery is supported, and the consumer has to remove duplicates using a stable Event ID. For example, suppose the search index read a task change event called `E17`, finished updating and stopped just before the ACK. The same E17 may be delivered again to the restarted consumer. An index that adds a new document for every event would create a duplicate, but one that checks by Event ID whether an item was already processed, or that updates the same target and Revision, can keep the same state even when it runs again. This is a condition the external consumer has to satisfy separately. Exactly-once guarantees for external brokers or distributed services have not been implemented.

The evidence from verifying races between identical commands and partial save failures is kept in the development record.[^6]

This common foundation for change is also needed for approval and execution in the Evolution Center conceived in Phase 0. Phase 1 did not go as far as implementing concept activation, however.

When a request ends up being sent twice is not something the AI decides. Even if the AI tries again under uncertainty, the system has to ensure that it can safely check the earlier result and continue the work. But what if a backup goes back to an earlier point and the Receipt itself is gone? Let's now see whether the same guarantees hold when records are moved and backed up.

## Can the same records be read in another environment?

So far, we have dealt with changing new records and task state safely within a single store. How do these principles apply when importing records from an earlier version of zae-vis or moving to another computer? Sending a single log makes it hard to know which experiment it was connected to at the time, and restoring the whole store must not bring earlier rights to work back to life. I treated importing material, looking through it, passing on only the necessary part and restoring everything as different problems.

### Preserving originals and turning them into knowledge

Existing Markdown research notes contain measurements, hypotheses not yet verified and plans for the next experiment all together. If the type and status of each sentence were decided automatically as soon as this material moves to the new store, separating originals from interpretations would have been pointless. The project and the location of the file have to be preserved first, so that what to register as knowledge from that material can be judged later.

So I decided to preserve the content and source of originals first. A Dry Run reads the Markdown of the existing Worklog and supported files such as audio and checks in advance what would be imported. The target project, the file hashes and a Plan Hash that identifies the import plan are presented to the user, and after approval they are checked again before the plan is actually applied.

Each file has a criterion for identifying its original, and running the same file again returns the existing result. If the original ID is the same but the content or target scope has changed, it is not overwritten automatically. If an error occurs midway, the results of completed files are preserved and the import can resume with the same plan.

For example, suppose an import of Project A's experiment note and a recording stopped after only the note was saved. Resuming with the same plan, the existing result for the note is used and processing continues with the recording. If the note was edited in the meantime, its content differs from what the user checked even if the file name is the same, so the plan has to be reviewed again. Preservation of originals and handling of duplicates were verified with synthetic material.[^7]

Importing originals is the beginning of knowledge management. Afterward, we need to be able to look through the stored relations, pass on only the necessary scope or restore the whole state. Exchanging material and backing up have different purposes here.

### Exploring by following originals and relations

If someone reports that an accuracy was copied wrongly from a note imported in this way, where should we start checking? Looking at the whole structure shows how knowledge and originals are connected. But to find what to correct, we have to locate the knowledge in Project A and go down to which version of the note was its evidence.

The Architecture Explorer conceived in Phase 0 shows more detail the further you go from the whole system into its components. This is called Semantic Zoom.

You can choose between the overall structure, the flow of knowledge, the data model, task handoff and the supported scope, and explore four levels of information. The Inspector lets you check your current permissions on the connected local service and look up the actual stored content of particular material or a task.

Instead of spreading every detailed relation across one screen, you start from the project you are interested in and go down to the relevant knowledge and its originals. What is magnified is not the data itself; the level of meaning shown on screen changes. Exploration has been implemented as far as looking up actual records through the authorized local API.[^9]

### Passing on a selection while preserving relations

There is no need to share the whole SQLite file just to pass the experiment records of a particular project to a teammate or an AI in another environment. But if only the log files are sent, it may be hard to trace which originals they came from.

So I implemented a Manual Package, which contains selected Events and managed Artifact Versions together with their relations. It is limited to a single Workspace or Project scope and checks read permission. If a necessary relation is not within the selection or a file has to be excluded, the reason is recorded.

The receiving environment also checks a separate target scope, approval, file hashes and the plan, and applies everything in one transaction. Even if the package claims that someone had permission, that permission is not granted as is in the new environment. Signing and encryption are not supported yet either, so the user has to review the files to be sent.

Consider sending a measurement from Project A to a colleague. If only the event of importing the note is sent, the colleague can hardly check which file the judgment was based on. So that event, the version of the note file at the time and the relation linking them are selected together. There is no reason to select personal memos from Project B on the same computer. When replacing a computer, on the other hand, the managed files and change history of both projects have to be preserved.

### Consistent snapshots and state recovery

To preserve all records at once, a backup is more suitable than a selective package. But when SQLite is using WAL (which records changes to a separate log first), we have to ask whether copying only the database file consistently preserves changes in progress.

A backup consists of the following. The file names are examples for explanation.

```text
backup/
  database.sqlite   # consistent DB snapshot
  artifacts/        # managed original files
  manifest.json     # paths, sizes, hashes, DB version
```

A snapshot of the database is made with the SQLite Backup API, and the managed files it references are stored with it. The Manifest records relative file paths and sizes, SHA-256 hashes, the DB version and its migration record. Because the Manifest is published last, after every item has been confirmed, a bundle whose copying never finished is not mistaken for a valid backup.

External URLs and references to external files are not downloaded automatically. A backup with references whose files were not preserved indicates that only the reference information can be restored.

But what if restoring a backup also returns the Receipts, ACKs and Leases discussed earlier to a past state? Work already completed after the backup may be missing from the restored copy. Executing commands again with past permissions could bring back the duplicate execution we had blocked.

So at present a restored copy is created only in a separate verified directory, and actual command processing and Outbox execution are blocked in it. A procedure for invalidating and reconciling earlier permissions and requests when switching to a live environment has not been implemented yet.[^8]

| Purpose | Importing existing originals | Selective exchange | Full backup and restore |
| --- | --- | --- | --- |
| Subject | Existing Worklog, etc. | Selected Events and Artifacts | DB and managed files |
| Scope of records | Originals and sources | Relations of the selected originals | Full history at the snapshot |
| Permissions and current work | Not created automatically | Not passed on | Execution blocked in the restored copy |

Migration of actual user data, live recovery and integration with external AIs have not been verified yet.[^10]

Originals can now be preserved and changes controlled, but this does not solve the work of picking out what to register as knowledge from new experiment logs. If a person has to enter the right answer every time, creating memory is expensive. If interpretations an AI extracts from logs are stored directly, on the other hand, the boundary of source and approval drawn earlier may collapse. The next stage places read-only candidate extraction and review in between, separating the discovery of new information in material from the act of changing actual knowledge.

[^1]: [Phase 1 integration test code](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/backend/tests/test_phase1_integration.py) and [development progress record](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/progress.md).
[^2]: [Knowledge repository tests](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/backend/tests/test_knowledge_repository.py), [Phase 1 exit verification](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/phase1-exit.md).

[^3]: [Task Revision and handoff design](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/adr/0006-task-revision-handoff.md), [P1-06 development record](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/progress.md).
[^4]: [Integration test over actual HTTP](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/backend/tests/test_phase1_integration.py).

[^5]: [Common SQLite command transaction design](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/adr/0007-command-transaction.md).
[^6]: [Common command development record](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/progress.md), [integration test over actual HTTP](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/backend/tests/test_phase1_integration.py).

[^7]: [Design for preserving originals and backup](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/adr/0008-backup-restore-import.md).
[^8]: [Local API and selective exchange](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/adr/0009-local-api-manual-package.md), [Phase 1 development progress record](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/progress.md).
[^9]: [Architecture Explorer design](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/adr/0010-architecture-explorer.md), [Chromium integration CI](https://github.com/zae-park/zae-vis/actions/runs/46375456542).
[^10]: [Phase 1 exit verification and scope](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/docs/v2/phase1-exit.md), [integration test code](https://github.com/zae-park/zae-vis/blob/2dab07428ca588cc7e395da88dd6967ecadb419f/backend/tests/test_phase1_integration.py).
