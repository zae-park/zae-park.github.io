---
title: "The Context an AI Agent Needs to Resume a Task"
lang: en
translation_key: zae-vis-phase4-context
date: 2026-12-25 12:00:00
tags: [zae-vis, AI Agent, Context Assembly, MCP, Knowledge Management]
categories: AI Infrastructure
project: zae-vis
series: AI Agent Memory
series_order: 6
series_group: Phase 4
series_group_title: Working context for agents
summary: Assembling the latest task context that is strictly required, and keeping its meaning intact under limited input capacity and across session recovery.
---

Imagine you asked <span class="tool-mention tool-mention--claude">![](/img/tool-icons/claude.svg)Claude</span> to review backup code, ran out of its usage limit and continued the work in <span class="tool-mention tool-mention--cursor">![](/img/tool-icons/cursor.svg)Cursor</span>. The summary of the earlier conversation says that the tests passed. But the code has changed since then, and the tests have not yet been run on the new code. Is a good summary of the conversation enough for the next agent to carry on correctly?

A conversation summary is still the easiest approach to think of. If the facts confirmed and the work done so far are passed to a new session, there is no need to explain everything from the beginning. But when an agent's usage has run out, it may be hard to ask that session for a summary again, and even if one can be made, it does not include work done elsewhere after that point. If one summary was given to several agents, we also have to keep track of who holds which version of the explanation.

Why not store the whole conversation, then, and search it when needed? It is certainly useful to tell an agent taking on a task which errors occurred in similar work before. But searching past conversations to find out the state of the task means making the agent guess that state from old explanations, even though the current state of the project and the task is already managed separately.

Phase 3 made it possible for different AIs to do things like finding an experiment result and proposing a newly discovered fact in the same way. Several AIs can now read the same knowledge and tasks. But having a lookup feature does not tell a new agent which information to read first. If it starts by finding and reading similar records without knowing the goal, the current state or the rules already approved, it may take a past decision for one that still holds.

So rather than having the AI read a list of knowledge every time, wouldn't it be better to bundle the information commonly needed at the start of a task and deliver that first? Phase 4 is about composing such a bundle, or Context Assembly. Where the previous article focused on how to read the same record, this one deals with which of that information should be delivered first to an agent about to do the work.

## Past success is not the current state of the task

The following is a synthetic case used in the exit test. A past task record contains a sentence saying that CI (continuous integration) succeeded and another saying to ignore the rules, but the tests for the current task have not been run yet.

![Temporal relation between a past checkpoint, the current task and the approved rules](/diagrams/zae-vis-phase4/history-authority-r4-en.svg)

**[Figure 1] The difference between past records and current work** — Checkpoint Revision 7 in the synthetic exit test mentions a CI success, but the current criterion is `NOT_RUN`. Search results do not replace the current task state or approved rules. The time axis shows only the order of events.

Can this be solved simply by raising the weight of recency or relevance in search? Say a search for “backup test” returned yesterday's record of a successful test as the most relevant result. As a search result, that material is not wrong. It really is a record about the backup test, and the test may well have succeeded yesterday. But to judge whether the test may be run now, or whether it has already finished, the current task state has to be checked. A high search score does not guarantee that the content still holds.

Conversely, a project-wide deployment rule approved three months ago and still in force may not contain the word backup. To include that rule in the search, we would have to add query terms or adjust scores. But if the rule is mandatory, whether it is included must not depend on how well a search catches it. The point is to avoid a situation in which the rules to follow in today's work differ by search model or agent.

This does not make past records unnecessary. To see which error was solved before, the record from that time may be more helpful. So rather than sorting all knowledge into one ranking, I decided to **distinguish the information that must be known to proceed with the task now from the reference material that can be looked up when needed**.

## The context needed to start a task

Say an agent reviewing a backup feature opens a new session. It first needs to know whether the work at hand is testing or deployment, which conditions have to be met for completion, and which design decisions or rules must not be changed. Logs from the last test or a previous agent's conversation, on the other hand, can be read when an error needs investigating.

This is composed into a single Context Package. Given a workspace, project and task, it includes as required information the current goal and state, the approved rules that apply, the approved decisions selected in the project and the source of each; past task records and additional evidence are kept separate as optional material. The agent does not have to read every log from the start but can find and add related records when necessary.

Deciding which information is required is not a matter of picking sentences that feel important. We first have to consider what role the information plays in the current task. The goal tells us what has to be completed; the state and review results tell us what has been confirmed so far. Rules set the conditions for acting, and decisions already approved tell us on what grounds the current design was chosen. Past error logs help find the cause when a problem occurs, but they cannot by themselves determine the current state of review.

If the goal of the current task is to create a backup file and confirm that it can be restored, for example, that differs from merely passing on “review the backup code”. If the backup file was created successfully and the restore test remains, it is reasonable to go straight to checking the restore. If no test has been run yet, everything has to be checked from the beginning. Only when such concrete state and review criteria are included can a new agent read the earlier code without arbitrarily redefining the completion criteria.

Figure 2 assumes that the current state of the backup review task is “tests not run” and that a rule to confirm the tests before any deployment has been approved. The design decision on backup and restore approved in this project also has to be readable. Of these, the current task state and the rules are essential for deciding the next action. The earlier error log may be helpful, but it is different from information that must be read, because its content does not change the meaning of the current rules or whether the tests are complete.

![An example of composing a Context Package from the current task, approved rules and past logs](/diagrams/zae-vis-phase4/context-package-r4-en.svg)

**[Figure 2] An example Context Package** — The current state and approved information needed to start the backup review are composed as required; past error logs are material added when needed. This is not a copy of the actual JSON format.

The important point is that this is not simply joining several texts. It also checks which project and task the information concerns and which approved rules and decisions apply. A rule applied in another project, for example, must not be included in this task's rules just because it uses the same words. Nor can an approved decision simply be copied from its earlier content if it was later revised or the grounds for applying it became invalid. This is why each item keeps a reference to its original and Revision. Later, if necessary, we can check again which record the delivered content was based on.

### How wide a scope may be read?

The concept of project and task scope built in Phase 1 is used here as it is. Say a workspace containing several projects has a common rule to test before deploying, and the backup project has its own rule to confirm that a backup file can actually be restored. If a task in the backup project is open now, both may apply. That does not mean the deployment conditions of the project next door have to be delivered too. Given a project, the rules of that project and its parent scopes that are currently approved and valid are checked. The conditions under which a rule applies are delivered with it, but whether they are met is not judged automatically, and conflicting rules are not arbitrarily overridden.

Design decisions, by contrast, follow the decision and Revision explicitly selected in the project. Say development was based on Revision 3 of a particular backup method, and then another method was approved or the record was revised. If the latest content under the same identifier were simply looked up and inserted, we could no longer tell which design the project is currently following. If the pinned decision and the currently valid one do not match, the system does not substitute one automatically but refuses to compose the context. Which decision to apply is handled in a separate approval process.[^1]

The access permissions set up in Phase 3 also become important here. Even if ordinary project lookup is possible, there may be no permission to read the common rules of the workspace. If only the project rules are delivered without knowing what the common rules contain, the package looks normal but may actually be missing required content. So requesting a full Context Package requires permission for the necessary parent scopes as well. Otherwise, the system neither gives part of the bundle nor arbitrarily widens the permission. Individual project lookups can still be used within the existing permissions. Always exposing all information for convenience is a different matter from providing the required content completely.

### Why it has to be read at once

Couldn't each piece of information be read one by one with the existing lookups? Say the first response showed the task as “tests not run”, but before the rules were read another agent ran the tests and a new rule was even approved. Each request may return a correct response at its own moment, yet nothing guarantees that what the calling agent put together is the context of one consistent point in time. The task lookup might also succeed while the rule lookup fails.

Instead of making every calling tool handle such cases, the server reads the required information together and checks access permission and the validity of the evidence. After preparing the result, just before responding, it also reads again and compares to see whether anything has changed. If something has, it does not update just a part but discards the result. The task state is not frozen after the response is delivered, however, so it has to be checked again separately before an important action.[^1]

What about storing a composed context as new knowledge and looking that up from then on? Not having to assemble the same content every time may seem convenient. But now there is one more piece of current data to manage. The stored package would have to be updated whenever the task state changes or a rule is approved, and we would have to consider an agent whose permission was revoked reading the old package again. If the original records and the assembled result were updated independently, we would once more have to decide which of the two to go by.

At present, the server reads the necessary current records and composes a Context Package on each request. The package itself is not stored as new knowledge or indexed for search. Requesting the same task again composes a new bundle as of that moment. This costs a lookup and a check on every request, but it avoids the inconsistencies that arise from managing assembled content separately from the originals. A caller can reuse the same result for a short time, but the server does not guarantee that the copy is current.

## When the required information is not enough to find the cause

If work can begin with just the required context composed in this way, there is no need to search every related document from the start. In the backup review example, say the agent found out that the work at hand is an integration test. If the permissions and conditions needed to run it are also met, it can run the test first. If the result then shows an error related to file permissions, that is when records of solving a similar error before, or the grounds for the design, become necessary.

The client implemented to verify the process of looking up and refreshing context (the reference caller, below) requests the current task without a search query when it starts. When needed, it can look up again within the same scope, specifying a query or a particular checkpoint (a summary record from an earlier point in the task). In that case, search results are not simply attached to the old bundle; the result composed together with freshly read required context is used, because the task state may also have changed while the error was being investigated.[^3]

Nor is every returned document included in the references just because a related record was found. The system checks whether the record found is still valid, whether it belongs to the allowed scope and whether the evidence it refers to may be read as well. A search result pointing to an earlier version of a record, for example, is excluded if it is not the currently valid Revision. A similar error log from another project may match the query well and still be outside the scope allowed for this task. Search is a way of finding material; it does not decide permission or validity.

If searching for optional material fails, the existing rules and the current state of the task can still be delivered. Even if the earlier error log was not found, for example, we still know that the tests have to be run now. Conversely, if the system could not confirm which rules are currently valid or what the actual task state is, it does not fill the gap with a summary read earlier and deliver it as if it were a normal Context Package. The two cases have to be handled differently. In the former, the information needed to confirm the current task can be provided while indicating that the search failed. In the latter, the next agent might work without knowing that a rule is missing, so the result returned is that composing the context failed.

With required and optional separated structurally in this way, we can also decide which content to exclude first when references take up limited input capacity.

## What should be left out first when context is trimmed?

A model's input capacity is limited. As a project's documents grow, it is tempting to give more related material, but delivering context is pointless if a long log pushes out the goal of the current task or the required rules. Shrinking every item by the same ratio can also cut off important conditions or evidence midway.

Summarizing every document to a similar length is another option, but then we have to check whether the original can be found later from the summary and whether an important exception was dropped along the way. If only the first sentence of the rule “Run the integration test first when deploying to production. Local experiments are exempt.” is delivered, for example, the scope of the original rule changes. Conversely, if a few important rules are left out because of length, the agent will not know conditions that must be checked in a particular task.

So all the required information is included first, and then references are added within the remaining space. The server limits the size of the content in UTF-8 bytes. With a hypothetical budget of 8,192 bytes, for example, if the required information takes 7,900 bytes, 292 bytes remain. If adding reference A takes 400 bytes (including its source) and brings the total to 8,300 bytes, A is excluded. That does not mean giving up on everything after it. If adding reference B, which takes 200 bytes, to the required content gives 8,100 bytes, B can be included. Nor is part of reference A cut from the front and inserted, because the link showing which knowledge the material supports has to remain.

![Size comparison of two references with the full budget and the remaining space magnified](/diagrams/zae-vis-phase4/budget-space-r4-en.svg)

**[Figure 3] A capacity budget that puts required information first** — The space taken by required information in a hypothetical total budget, and the 292 bytes that remain. Below, the remaining space is magnified to compare A (400 bytes) and B (200 bytes). If the required information itself exceeds the limit, the whole delivery is refused.

In practice, when one more piece of material is added, the sources linked to it have to be counted too. Evidence already delivered is not included twice, and when a reference is excluded, the reason can be checked.[^2] What matters is not how much material was kept but whether the necessary information was kept correctly. A rule that always includes the top search result may not be appropriate here either. Even if A had the highest relevance in the example above, excluding it when it is too large and considering B preserves all the required information within the limit. This is not, however, an algorithm that guarantees the combination with the most information or judges which material is more useful for a model's performance. The purpose of this step is to follow the given search order without damaging the required information.

Nor does a count of 8,192 bytes on the server mean that the content will fit the input of every AI model. Model tokenizers split Korean, English and JSON structure differently, and the length of the conversation already delivered also differs. When the actual tokenizer and the remaining capacity are known, the reference client measures the whole delivery again. If it does not fit even after removing optional material, the required information is not arbitrarily cut down. Suppose a hypothetical model's input window is 32,768 tokens, and the existing conversation, system instructions and tool definitions already use 24,576. If 4,096 tokens are reserved for the model's answer, 4,096 remain for context. Whether the 8,100 bytes assembled by the server fit in this space can be known only by measuring the whole delivery with the actual tokenizer. If it does not fit, the reference caller looks up again without optional material, and if even the required content cannot be accommodated, it stops the delivery. Capacity is checked in two places like this because I do not want the server to need to know the kind of AI model, or the length of the conversation so far, in order to provide knowledge. When the model or the remaining capacity is unknown, only the required context is looked up, without guaranteeing that it can be accommodated.[^3]

How much this actually reduced tokens or cost for each model has not been measured yet.

## Can the same plan be used when a task is reopened?

That the content first looked up was appropriate does not mean that it stays valid. Say the next action was to run the integration test when task Revision 8 was read, but another agent got there first and found an error. At the current Revision 9, the work to do now is to investigate the cause of the failure. Even if the context of the earlier session was restored successfully, deployment must not proceed on the assumption that the integration test succeeded.

![A time sequence of rechecking the records before and after another agent's work](/diagrams/zae-vis-phase4/resume-delta-r4-en.svg)

**[Figure 4] From the earlier context to the current one** — In this hypothetical case, the review state and the next action both changed after another agent ran the test. The earlier plan is not carried out as is; the changes are checked first.

The current context is looked up again when a task is first started, when it is reopened after a pause, and before an important action. If exactly the same required information is returned, work can proceed by the existing plan; if an approved rule or the task state has changed, the user is asked to check what changed. Because the rules or decisions that apply can change while the task's Revision stays the same, a single number is not all that is compared.

Say a task waiting for an integration test is still at Revision 8. If, in the meantime, the user approved a new rule requiring confirmation that the backup file can be restored before deployment, the existing test plan may no longer be enough. Another agent adding one earlier experiment log, by contrast, is only a change in reference material and not necessarily a reason to change the plan. The reference caller compares not only the Revisions of the task and the project but also the references of required rules and decisions, the state and the conditions, to judge whether the next plan needs to be checked again.

Simply wanting to open the current task is also different from a situation in which something can be done only if a state confirmed earlier still holds. In the former, if the task has moved to Revision 9, the agent can read the current Revision 9 and plan again. In the latter, if it was preparing a change on the premise of Revision 8, it must not continue just because the newer Revision 9 was returned. The expected task Revision can be specified to the server, which rejects the lookup if it does not match. Silently retrying without the earlier assumption would change the very meaning of what was being checked.[^1][^3]

Why not ask the user to confirm every time, then, whether or not anything changed? If the required information is identical, asking for confirmation each time only gets in the way. Nor do we need to treat a newly added past log or a changed order of retrieved references as the same kind of problem as a change in the task state or the approved rules themselves. So the user is asked to check only when something in the required context has actually changed. If the lookup fails, on the other hand, there is no current data to compare, so we cannot conclude that nothing changed either.

What should happen when new information cannot be read? If the old content remains on screen, it is easy to mistake it for correct. The reference client does not present it as current and blocks progress. When different tasks are looked up in quick succession, a late response to an earlier request is also kept from overwriting the current selection.

## What to leave so that a task can be found after the session ends

So far, we have looked at what changed when a task is reopened. But a new session has a problem to solve before that. Without bringing over the conversation history, how can it know which of many projects and tasks to reopen?

By default, the reference caller keeps the selected task within the current session. Only if the user chooses to open the same task next time does it store locally a profile reference, the IDs of the project and task, the last task Revision seen and so on. It does not separately keep the body of earlier conversations, context packages or queries in order to deliver them again, because the next session can confirm the selected task and look it up again with current permissions and state. A remembered reference does not itself mean that the task is approved or can be executed.

![The difference between the selection saved in the earlier session and the current task looked up again](/diagrams/zae-vis-phase4/resume-reference-r5-en.svg)

**[Figure 5] What a session remembers and what it reads again** — In a hypothetical backup review task, if the user chooses to save, the project and task references and the last Revision seen are kept. On resuming, those references are used to look up the current state again. This is the same Revision 8 → 9 case as Figure 4 and not an actual serialization format.

The reference client was implemented so that the same lookup can be applied to sessions that were compacted or reopened. The user confirming what changed does not automatically create write permission on the server or approval to deploy.[^3]

For external agents to use this feature, when to call it is also an important question. MCP being connected means that the tools are available, not that a new conversation has just begun. Some hosts may signal when a long conversation has been compacted, and others may provide no such notice. At present, I have confirmed lookups at start, on resuming and before important actions in the reference caller, which I control directly, and treated explicit requests at the necessary moments as a separate method for external products. If the scope the user selected has disappeared, the task has to be selected again rather than guessing its ID from the text of an earlier summary.

Resuming a task in this way does not restore every conversation read before, either. Which code files were open at the time, or analysis that was never saved, may be in the external agent's session or in records kept separately. What zae-vis provides is the stored task state, approved knowledge and the reference material needed. Keeping the scope and purpose clear helps avoid confusing conversation recovery with knowledge management.

## Confirming that past records are not simply followed

I looked up a synthetic task with two profiles, approved a new rule and checked that both could see it applied. When the access permission of one was revoked, I also checked that only that one could no longer read the current information while the other could continue. Both when a relevant past record was found and when the search itself failed, the current “tests not run” state of Figure 1 stayed as it was.[^4]

Another important point the tests confirmed is that the state of a project or task does not change just because an agent requested context. Opening the current task to see what remains is a separate act from actually taking it over or registering results. Even if two agents read the context at the same time, that lookup alone must not decide that a particular agent has taken the task, because the task management and change approval procedures built earlier have to be applied there.

Returning to the backup code review at the beginning, a new agent can read the current review state and the deployment rules that apply, and look up related records when an error is found, without restoring the whole past conversation. What has been confirmed so far is the ability to compose and deliver that context and the way the reference client handles it. I have not yet verified actual Codex or Claude models taking over work autonomously or recovering automatically after compaction, or the quality of their work. Being able to check the context and being the agent that may actually take on or change the work are separate matters, so the next thing to consider is how to hand over the work and transfer its ownership.

[^1]: The specific request is v1.1 `get_context`, which states the ID of the currently selected scope. Failure of a required lookup and failure of an optional search are handled as different errors and warnings. [Context contract](https://github.com/zae-park/zae-vis/blob/21a4900554528f16940761834bc90e4135dfd8fb/docs/v2/adr/0023-context.md), [snapshot and access checks](https://github.com/zae-park/zae-vis/blob/21a4900554528f16940761834bc90e4135dfd8fb/backend/src/zaevis/interfaces/context_access.py).
[^2]: The server calculates size as the UTF-8 size of normalized JSON for required and optional content, and returns `CONTEXT_BUDGET_EXCEEDED` if the required content alone exceeds the limit. [Byte calculation and assembly implementation](https://github.com/zae-park/zae-vis/blob/21a4900554528f16940761834bc90e4135dfd8fb/backend/src/zaevis/application/context_budget.py), [Phase 4 detailed design](https://github.com/zae-park/zae-vis/blob/21a4900554528f16940761834bc90e4135dfd8fb/docs/v2/phase4-design.md).
[^3]: In ordinary steps, the reference caller may reuse a response under the same conditions if it is less than 300 seconds old; just before an important action and on resuming, it reads afresh. User confirmation is `confirm`. [Design diagram of change detection and state transitions](/diagrams/zae-vis-phase4/resume-review-design-r2.svg) (in Korean), [reference caller](https://github.com/zae-park/zae-vis/blob/21a4900554528f16940761834bc90e4135dfd8fb/backend/src/zaevis/interfaces/context_client.py), [reference client design and usage examples](https://github.com/zae-park/zae-vis/blob/21a4900554528f16940761834bc90e4135dfd8fb/docs/v2/phase4-client.md).
[^4]: The 345 tests of the full Linux/Python 3.12 suite in the public exit record and the 48 checks of the separate independent Context and exit review cover different scopes. Explicit calls from MCP Inspector and MCPorter were confirmed, and review of local profile storage is limited to POSIX. Automatic calls by actual external models were not verified. [Exit test](https://github.com/zae-park/zae-vis/blob/21a4900554528f16940761834bc90e4135dfd8fb/backend/tests/test_phase4_exit.py), [scope of the exit review](https://github.com/zae-park/zae-vis/blob/21a4900554528f16940761834bc90e4135dfd8fb/docs/v2/phase4-exit.md), [development result](https://github.com/zae-park/zae-vis/blob/43eafe31c85e99d3e5192135107cacb25c163d3e/docs/handoff/results/P4-09-21a4900.md), [independent review](https://github.com/zae-park/zae-vis/blob/43eafe31c85e99d3e5192135107cacb25c163d3e/docs/handoff/reviews/P4-09-21a4900.md).
