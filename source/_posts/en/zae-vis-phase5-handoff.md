---
title: "How to Hand the Same Task to Another AI Agent"
lang: en
translation_key: zae-vis-phase5-handoff
date: 2026-12-29 09:00:00
tags: [zae-vis, AI Agent, Task Handoff, Concurrency, Knowledge Management]
categories: AI Infrastructure
project: zae-vis
series: AI Agent Memory
series_order: 7
series_group: Phase 5
series_group_title: Task handoff and ownership
summary: Sharing a Task's current state and review evidence instead of moving the conversation, and handling ownership and failure recovery safely when the agent changes.
---

Imagine you asked Codex to review a product price list: check that prices are recorded correctly, and find any that are blank or outside the allowed range. You checked the prices of two ordinary products first and were about to look at the remaining boundary conditions when you decided to continue the work in another agent, <span data-no-zoom class="tool-mention tool-mention--claude">![](/img/tool-icons/claude.svg)Claude Code</span>. What should you tell the next agent?

In the earlier [Phase 4](../../25/zae-vis-phase4-context/), I composed a Context so that a new agent could read the project's rules, decisions, evidence and current task state without restoring the conversation. That should save the effort of explaining to another agent what has been done and what comes next. But once an agent understands the work, is it all right for it to start changing it immediately?

If every agent that opens the price list can change the review results, simply opening a new session to ask about progress creates a second assignee. If new sessions are read-only, on the other hand, you have to go back to the old session even when you really do want to hand the review over. In Phase 5, I decided to settle **who may write results, and from when, while the same task is read in several places**. Let's first follow a handoff using a hypothetical price list, then look at what could be confirmed in an experiment that used two actual products.

## How long does “two checked” stay valid?

“I've looked at the two ordinary prices. Three to go.” If this note also lists the product names and prices, can the next agent simply review the remaining three?

Consider price list v3, where the allowed prices run from 100 to 10,000 won. 500 won and 1,200 won are within range. What remains is to check that one blank, 99 won and 10,001 won are detected as errors. But what if, in the meantime, v4 changed 500 won to 50 won? The earlier note was accurate when it was written, but trusting it and checking only three items misses the new error.

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase5/memo-vs-task-r1-v21-en.svg" target="_blank" rel="noopener"><img src="../../../../../diagrams/zae-vis-phase5/memo-vs-task-r1-v21-en.svg" alt="A review conversation, and a record for price list v3 with two ordinary prices passed and one blank and two out-of-range prices pending" style="max-width:600px"></a><figcaption><strong>[Figure 1] Two ways to hand over price list review records</strong> — On the right, passed items are distinguished from remaining ones, and we can also see which version of the material the pass was based on.</figcaption></figure>

So from the start of the work, the goal, criteria, progress and evidence are gathered in a single Task. The Task ID stays the same when the assignee changes. If the new assignee created a separate task and copied the note into it, we would have to decide again later which side's “done” to believe.

If we overwrite everything with the latest result, meanwhile, we can no longer tell why 500 won passed in the first place. So the Task and its evidence at a particular moment are fixed as a **checkpoint**. Whoever takes over compares the judgment made then with the Context that can be read now. The record that v3 was checked stays as it is, and the items that changed in v4 can be reviewed again.[^1]

The version of the price list and the change number of the Task are separate things here. zae-vis does not notice by itself that an external file was edited. Checking the version of the material and reflecting new results in the Task is still up to the reviewer.

## When a task is read, and when it is taken on

The Task introduced in Phase 1 states what has to be checked for the work to be finished. The Context of Phase 4 gathers the latest material needed to start it. In Phase 5, a client guides the process from reading these two to actually applying a result.

Say A, who is doing the review, hands the work to B. A and B here are **profiles**, the acting parties that the server distinguishes through authentication. The user decides which profile may issue which commands on which Task. This permission is called a Grant. For example, even if B may read this price list's review record, accepting the handoff or updating the results requires each of those commands to be allowed on the Task.

If the assignee changed the moment A proposed the handoff, the work would stall when B had no permission to read the evidence files or had not seen the proposal. If instead it changed the moment B opened the files, B could not look first to see whether the handoff was feasible.

So when A makes an **offer**, it specifies the current checkpoint and the receiving profile B, and the assignee changes when B **accepts**. Time passes between the two actions. Meanwhile, A may have continued the review, B's access may have been revoked, or the offer itself may have expired. On acceptance, the server checks again that the target, the permissions, access to the evidence and the state of the task at the time of the offer are still valid.[^2]

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase5/ownership-timeline-r1-v21-en.svg" target="_blank" rel="noopener"><img src="../../../../../diagrams/zae-vis-phase5/ownership-timeline-r1-v21-en.svg" alt="A timeline in which A's r4 and f1 at recording and offer become B's r5 and f2 at acceptance, and the assignee is released at completion" style="max-width:600px"></a><figcaption><strong>[Figure 2] Write permission held between offer and acceptance</strong> — Only the main moments of the proof described later are shown. The red dotted line is the blocked path if a save request from A arrived after acceptance.</figcaption></figure>

Why does the figure keep two numbers? Suppose the same A opened two windows and finished the blank check in one of them. If the other window saves a result based on its older view, the blank may go back to pending. The **Revision** (r) tells whether the task state has changed since that view was read. It goes up whenever progress is updated, even if the assignee stays the same.

The **Fence** (f) distinguishes when the write permission was granted. An assignment has a period of validity (lease), so that one profile does not hold a task indefinitely after its session disappears. When it runs out, B does not automatically become the assignee. Even if the same A later obtains permission again, requests sent by its earlier session still carry the old number. This is a difference that comparing only the assignee's name would miss.

At the time of the offer in the figure, A still holds `r4/f1`. When B accepts, the server updates the assignee and the expiry, creates a successor checkpoint at `r5/f2` and closes the offer. These changes are tied into one transaction, so that even if two acceptances race, ownership passes only once. A late `f1` request from A can no longer be applied to the Task. This does not, however, stop a program already running on A's computer or cancel its writes to external files.

### What has to be checked before the review can be finished?

Before accepting, B looks at the checkpoint A left alongside the latest Context. In the checkpoint, 500 won in v3 is still marked as passed, but the material to review now is v4. B checks that it can read the evidence for v4 and that accepting and updating this Task are allowed. After accepting, it confirms the permission it received and the new checkpoint, and continues the review.

Is it enough to check only the remaining three? In v4, 50 won is out of range too. B checks that 1,200 won passes, that 50, 99 and 10,001 won are detected as range errors and that the blank is detected as missing. The criterion here is finding wrong values. Even though 50 won is a wrong price, the check passes if the checker found the error.

B links a specific version of the report containing these results to each criterion as evidence. Even if every check passed, the task cannot be completed if the version of the report cannot be confirmed or an unresolved blocker remains. Whether a v3 report was attached to v4 results by mistake, for example, has to be compared by a person. The server confirming that the evidence has a valid version does not guarantee the content of the report.[^1]

## If you accepted but no response comes

Say B pressed accept but the screen did not change. The request may never have reached the server, or the task may already have moved to `r5/f2` and only the response was lost. If B accepts again with a new request and is told that the offer is already closed, it still cannot tell **whether the first request succeeded**.

So the reference client attaches a key to each request the user approves, and when the outcome of a transmission is uncertain, it first looks up the processing record (Receipt) using the original command and key. Just as you look up a payment by its receipt number, there is no need to guess the result of a past request from who the current assignee is.[^3]

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase5/receipt-recovery-r1-v21-en.svg" target="_blank" rel="noopener"><img src="../../../../../diagrams/zae-vis-phase5/receipt-recovery-r1-v21-en.svg" alt="After a lost response, a matching processing record confirms the result, an unavailable record allows a conditional retry, and a conflict or revoked permission stops the process" style="max-width:600px"></a><figcaption><strong>[Figure 3] What to check before sending the accept command again</strong> — On success, the current state is read again. If expiry, rejection or withdrawal is confirmed, that result is kept and the client returns to read-only. Only when the record cannot be looked up are the original request and current conditions checked to consider a retry.</figcaption></figure>

What if the record found by `recover()` says that the acceptance succeeded, but the connection drops while the new task content is being loaded? In that case, the client keeps the acceptance result and uses `step(refresh=True)` to read only the current state again. If the record says expired, that too is a settled result. B must not be assumed to have gained write permission.

It is trickier when the record cannot be looked up. We cannot conclude that the request has not been processed yet, so a retry can be prepared only if the client still has **the same key and the original request it sent**. The user must approve again, and the conditions must still match just before execution. If the key conflicts or permission has been lost, sending stops. If the program restarted and only the key survived without the original request, the processing record can be looked up, but the request is not reconstructed from memory.

## What was actually carried on across two products

How can we tell whether a handoff went well? The second agent replying “I'll take it from here” hardly tells us whether the first results were preserved. So, separately from the price list example, I used a small shipping fee exercise in which file changes and test results could be checked again.[^4]

Both the order subtotal and the shipping fee are in cents. If the subtotal is below 5,000, shipping is 500; otherwise it is 0. All the two products returned was a JSON array pairing subtotals with expected shipping fees. A tool approved by the user saved this array to a file and committed it to Git. The tool also called the reference client (TaskClient) to read and change the Task.

First, two ordinary inputs were received from Codex and saved as `ordinary.json`. The point at which A recorded the result after checking it is `r4/f1` in Figure 2. When A offered the handoff and B accepted, it became `r5/f2`.

What was Claude Code shown, then? After B confirmed the successor checkpoint, the tool composed a second request from the original commit identifier (SHA) and the remaining work read from zae-vis. The user passed this request to Claude Code without sharing the first conversation. The existing file was kept, and only three boundary inputs for `boundary.json` were received. Following the responses of the two products and the user's relay in Figure 4 shows how the subtotals and expected fees in both files were finally verified together.

Suppose the condition was written by mistake as `subtotal <= 5000` instead of `subtotal < 5000`. The first two inputs give the same result with either expression. There is no difference up to 4,999 either. Only an input of exactly 5,000 produces a shipping fee of 500 from the wrong expression. What matters in this example is not who came up with better inputs; the boundary values were specified in the exercise in advance. The success of the handoff was judged by **whether all five cases could be verified together while preserving the first two**.

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase5/phase5-f4-r2-en.svg" target="_blank" rel="noopener"><picture><source media="(max-width: 640px)" srcset="../../../../../diagrams/zae-vis-phase5/phase5-f4-r2-mobile-en.svg"><img src="../../../../../diagrams/zae-vis-phase5/phase5-f4-r2-en.svg" alt="The process in which the user added three boundary inputs from Claude Code while preserving two ordinary inputs from Codex, and independent verification reproduced both files"></picture></a><figcaption><strong>[Figure 4] Task handoff relayed by the user, and independent reproduction</strong> — The two ordinary inputs from Codex were preserved and three boundary inputs were received from Claude Code. The user's relay, the task record and the separate reproduction afterward are distinguished. All five cases across the two files passed.</figcaption></figure>

After the user relayed the second response, the tool checked all five cases again, including the existing inputs. The user registered the evidence, B linked the relevant version to each criterion, and the task was completed at `r7`, releasing ownership. In this process two profiles took part in the same Task, leaving two evidence versions and seven processing records.

The independent review reproduced both stages of change from the initial state in a separate temporary Git repository. It checked which commit each commit followed, whether only the permitted files had changed, and whether the SHA-256 values of the test output and the report matched the record. The final count of five passes alone cannot rule out that the first two inputs were replaced with different ones.

The process of calling the products and receiving their responses relies on the operator's observation. The original proof database was deleted, so the independent reviewer could not query its records directly again. The results of verifying the API, CLI and MCP locally are kept separately.[^5] None of this means that the two products connected to each other directly over MCP, or that they synchronized conversations and handed over work without the user.

In Phase 4, the question to ask a new agent was “Which criteria should be followed in this project?” When handing over a review, we can now ask one more: “Up to which version has it been checked, and who is the assignee that can update the result now?” Only when the answer can be found in the same task record can the next session preserve the checks already finished and continue with the remaining items.
[^1]: [Task Revision and atomic handoff design](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/docs/v2/adr/0006-task-revision-handoff.md), [Phase 5 design](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/docs/v2/phase5-design.md).
[^2]: [Implementation of Offer and Accept](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/backend/src/zaevis/interfaces/handoff_v12.py#L95-L195), [tests for concurrent acceptance, expiry, earlier ownership and rollback](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/backend/tests/test_task_handoff.py).
[^3]: [Approval and response recovery design of the reference task client](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/docs/v2/adr/0030-task-client.md), [implementation of Commit and Receipt handling](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/backend/src/zaevis/interfaces/task_client_v12.py#L607-L754), [failure and manual recovery examples](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/docs/v2/phase5-client.md).
[^4]: [User relay procedure](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/docs/v2/phase5-product-proof.md), [shipping fee exercise specification](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/backend/tests/p5_probe.py#L13-L19), [inputs and relay record](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/docs/v2/phase5-product-proof-20261228.json), [independent re-review of the product relay and Git reproduction record](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/docs/handoff/reviews/P5-09-7261402.md).
[^5]: [Local integration test on the same Task](https://github.com/zae-park/zae-vis/blob/a9e341e4b142866570a5a084698272c40d863aad/backend/tests/test_task_operations.py), [exit verification matrix](https://github.com/zae-park/zae-vis/blob/51da42601cdf048ec588bca6261dfde168fe74db/docs/v2/phase5-exit.md), [final independent exit review](https://github.com/zae-park/zae-vis/blob/51da42601cdf048ec588bca6261dfde168fe74db/docs/handoff/reviews/P5-10-a9e341e.md). In the final check, 13 required CI jobs succeeded and 3 release-related jobs were skipped as expected. These are not measurements of model quality.
