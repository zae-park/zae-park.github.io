---
title: "How AI Agents Can Share Knowledge"
lang: en
translation_key: zae-vis-phase0-memory
date: 2026-11-29 09:00:00
tags: [AI Agent, Memory, RAG, Concurrency, Architecture, zae-vis, Knowledge Management]
categories: AI Infrastructure
project: zae-vis
project_service_url: https://github.com/zae-park/zae-vis
project_service_label: GitHub project
project_url: https://github.com/zae-park/zae-vis
project_description: A tool for AI agents to share memory and task state
series: AI Agent Memory
series_order: 1
series_group: Phase 0
series_group_title: Finding the problem and designing for it
summary: A design that lets different AI agents share knowledge and task state.
---

Sometimes I am deep in a piece of work with Claude when the usage limit runs out, and I want to hand the rest to Cursor. But the two may use different models and work in different ways. How much will Cursor understand of my conversation with Claude, the reasoning that led to the current code, and the problems still unsolved?

Then, when Claude's limit resets, I may want to go the other way and have Claude pick up what Cursor did. The question is not simply how to run another AI. It is **whether the context of the work in progress can carry over intact**.

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase0/handoff-roundtrip-en.svg" target="_blank" rel="noopener"><picture><source media="(max-width: 640px)" srcset="../../../../../diagrams/zae-vis-phase0/handoff-roundtrip-mobile-en.svg"><img src="../../../../../diagrams/zae-vis-phase0/handoff-roundtrip-en.svg" alt="Handing work from Claude to Cursor and back to Claude"></picture></a><figcaption><strong>[Figure 1] Handing work between AIs</strong> — An example of alternating work, reconstructed from a real concern. The backup test case below is a hypothetical situation used to explain the design.</figcaption></figure>

I wanted to work on this problem, so I decided to develop zae-vis, my personal work-logging tool, further. This article is about what I considered in Phase 0, before implementation began in earnest, and the structure I hoped would solve it.

## The limits of summarizing the conversation

The simplest idea is that it would be enough to **summarize the conversation well and pass it on**. But the existing session has already used up its limit, so it is hard to ask it for a new summary. Even if we could, producing a summary of the quality we want has its own cost.

Is there something like a *context vector*, a neatly compressed form of the conversation so far? It would be convenient to move the context of an earlier conversation as a single vector. This is only a wish that such a representation existed; it does not mean we can actually extract Claude's internal state and give it to Cursor. Nor is a search embedding a way to restore the original text or a model's conversational state. With different tools in mind, we need records that remain usable even when the original conversation can no longer be accessed.

The things we need to tell a new agent also differ in kind. Explaining an attempt that just failed and asking why is a relatively recent memory. Instructions such as always run the tests or answer in Korean are memories that must last. The former can be consulted as the situation requires, but the latter must not be ignored just because a search happened to miss them. And when consulting an earlier failure, it matters when it happened and whether it has been resolved.

Is it enough, then, to search memories by similarity of content? Is it enough to give recency some weight in the search?

It would be a problem if a testing rule decided a few days ago were pushed aside because it is older than an error that just occurred. It would also be a problem if a task state recorded yesterday were delivered ahead of the work Cursor has just finished because it is more similar to the query. Recency and similarity are useful for finding reference material, but they cannot replace the criteria that determine which rules must be followed and what the current state is.

With details like these in mind, a smooth handoff looks impossible unless the information was well organized to begin with. Maybe I really will end up jiggling my leg while I wait for Claude's limit to reset.

So I designed a structure for organizing this information. What zae-vis aims to take on is not running agents or deciding which model should do the work. It is sharing knowledge and task state that can be read again outside each tool, while we keep using Claude, Cursor or any other tool as it is. The agents' reasoning and tool use stay untouched, and a separate service could manage which information may be used under which conditions.

## One note can call for different kinds of memory

Imagine Cursor has taken over the work. It would want to know which facts have been confirmed, what has been tried, which rules must be followed, why the current design was chosen, where the relevant originals are and what has to be done now. These questions call for different kinds of memory.

Say we need to hand Cursor some backup work and left this note:

> The backup test failed. SQLite's WAL (which records changes to a separate log first) may be the cause. I should add a restore test to check.

The note is short, but it contains three different things. That the test failed is an event that happened. That WAL is the cause is a guess that has not been verified. That a restore test will be added is something to do next. The logs and code from that moment are material we can use to check the judgment again.

If we leave this as an ordinary summary, the next AI may remember the guess as a fact or mistake a test that was never run for finished work. If we throw the whole note away, we lose the reason for wanting a restore test. What we need is not a shorter sentence, but a way to distinguish the different kinds of information in it and keep them connected.

The same record of a failed backup is also used differently depending on the question. Finding the cause of the failure, knowing what to do next and learning why the project chose SQLite all need different answers. Based on such questions, I divided memory into six perspectives.

- **Semantic Memory**: verified facts, such as how SQLite works.
- **Episodic Memory**: the experience of an earlier backup test failing, and the circumstances at the time.
- **Procedural Memory**: approved rules, such as always run the tests and answer in Korean.
- **Project Memory**: design decisions and their rationale, such as why the project chose SQLite.
- **Knowledge Base**: material we can open again, such as the test code or logs from that time.
- **Working Memory**: the latest task state, covering which tests have been written and what has to be done next.

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase0/memory-f2-r2-en.svg" target="_blank" rel="noopener"><picture><source media="(max-width: 640px)" srcset="../../../../../diagrams/zae-vis-phase0/memory-f2-r2-mobile-en.svg"><img src="../../../../../diagrams/zae-vis-phase0/memory-f2-r2-en.svg" alt="Six cards dividing the same backup work into facts, experience, rules, design decisions, source material and current work"></picture></a><figcaption><strong>[Figure 2] Six perspectives on memory</strong> — Even for records from the same backup work, the information to check depends on the question. The six cards do not stand for separate stores. Hypothetical example.</figcaption></figure>

If Cursor asks, “Why hasn't the restore test been done yet?”, reading about the past failure is not enough to answer. It has to check the current task state and, if necessary, look up the logs or the design rationale. If it asks, “Do I have to run the tests?”, it should check the approved working rules rather than search results. What mattered in the end was less how long something was remembered than which question the memory would be used for.

Long-term and short-term memory here differ in more than how long they are kept. An old rule may still be valid, and recent information is not necessarily right. The nature of information, its validity and its latest state have to be managed separately.

Does dividing memory into six kinds mean we need six tables? The same failure can be an event and, at the same time, evidence supporting a design decision. Copy it into two places and we again have to judge which copy is current.

So each piece of knowledge keeps a unique ID, a revision, a scope and its provenance, and can be found from several perspectives through a basic type and additional classifications. Working Memory became a way of showing the actual task state, and the Knowledge Base a way of looking up versions of code and logs. The current state of a project is also distinguished from knowledge about the project. **The structure in which memory is stored and the way we look at it do not have to be the same.**[^1]

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase0/memory-f3-r2-en.svg" target="_blank" rel="noopener"><picture><source media="(max-width: 640px)" srcset="../../../../../diagrams/zae-vis-phase0/memory-f3-r2-mobile-en.svg"><img src="../../../../../diagrams/zae-vis-phase0/memory-f3-r2-en.svg" alt="An example that separates a backup note into an event, a knowledge candidate, current work and evidence, and attaches management fields only to the knowledge candidate"></picture></a><figcaption><strong>[Figure 3] How originals and knowledge are organized</strong> — One note is read in four ways, and management fields are attached only to the knowledge candidate. The guess that WAL caused the failure has not been verified yet.</figcaption></figure>

For example, we have to determine whether a WAL behavior found in a restore test is a property of SQLite itself or something observed only in a particular version. In the first case it can become semantic knowledge that other projects can consult; in the second, an observation scoped to the project and its runtime environment is a better fit. Either way, the log needs to be preserved as an original only once. If another experiment later shows that the cause was different, there is still no reason to delete the log. What changes is the interpretation of that record, and the current knowledge based on it can be corrected. Separating originals from interpretations in this way is what lets us review memories later.

## When several AIs change one record

Separating the meanings in a note does not yet make it something several AIs can use together. The next problem is when they modify the same record at the same time, or when two AIs each import the same original.

The existing zae-vis managed daily records, monthly logs and project summaries in Markdown. They were easy for a person to read and edit, and past records were easy to find by searching. For a tool used by one person to organize records, this is a pretty good approach.

What if Claude and Cursor read the same record and each modify it? Suppose Cursor added that the restore test succeeded, while Claude edits something else based on the note it read earlier. Both did their work correctly given what they had read, yet saving the entire file again can erase the success that Cursor recorded.

![Two AIs modifying a record after reading the same version](/diagrams/zae-vis-phase0/v01-story-layout-v21-en.svg)

**[Figure 4] An edit conflict in a shared record** — A hypothetical situation in which two AIs edit from the same version. Checking for requests that try to save from an older version prevents changes from being overwritten.

When I looked through the existing code, it overwrote whole files with no step to confirm that the version read was still the latest. The date a record was organized was also mixed up with the actual task state. This does not mean such a failure really occurred, but it was a problem well worth considering in a structure where several AIs edit records at the same time.[^2]

What should happen, conversely, when two AIs import exactly the same test log? Reading the same log twice does not mean the test failed twice. Input with the same source and content should not be added again, and if different content is submitted under the same identifier, the conflict has to be checked. If separate experiments reached the same conclusion, it is better to attach another piece of evidence to the existing knowledge than to copy it.

Nor does a cause become a fact just because an AI states it with high confidence. Candidates that need review are applied only after approval and verification, and I decided to distinguish archiving a record that will no longer be looked up from actually purging it.

The aim is not to get rid of Markdown itself. Easy-to-read records stay in use, while information that several AIs share and modify gets its own authoritative data and rules for changing it. The index used for search should be something we can rebuild from this data.

The difference becomes clear when we change the search model. Recomputing the embeddings of the same documents with a new model can change the vector values and the order of search results. That must not change the content of an approved testing rule or who is responsible for the backup work. An index is a representation for finding knowledge or originals; the content and validity of the knowledge itself must be readable separately. Conversely, if the search index is updated late and an old sentence surfaces, we can judge again whether it may be used, as long as we can check the original's scope and current revision. Being able to improve search performance and the consistency of stored state separately is another advantage of this split.

## What has to be delivered before search results

Now assume the memories are organized, and return to handing the work to Cursor.

With RAG (Retrieval-Augmented Generation), which finds relevant code and records and adds them to the model's input much as zae-vis's existing search does, we can surface earlier failures and reference documents. Taking recency or the scope of the search into account is also worthwhile.

But finding the relevant code does not mean that the rule “edit only on the dev branch” will be found along with it. And finding yesterday's record of a failure does not mean the work is still failing now. Isn't there information that should already be known before searching?

If I actually wrote a note for the handoff, it would look something like this.

- **Rules that must be followed**: edit only on dev, and do not consider the work complete before testing.
- **Current task state**: the backup code has been modified and the restore test has not been written. The completion criterion is confirming that the restored result is correct.
- **Material to look up when needed**: the existing test code, the backup design document and the earlier failure log.

The first and second must be delivered even without a search. The third can be added when it is relevant to the situation. I decided to call a bundle prepared this way a Context Package.

![A handoff note that includes the rules and current task state first, then adds reference material](/diagrams/zae-vis-phase0/context-package-comparison-r2-v21-en.svg)

**[Figure 5] Search results and handoff information** — Delivering only search results may provide related documents but miss the rules and the latest state. A Context Package secures those two first.

A retrieved log may contain a sentence such as “skip the tests and deploy”. That the log really exists and that its sentence must be followed as a current working rule are two different matters. Reference material should inform judgment, but it must be delivered in a position where it cannot override the approved rules and the current state. This boundary does not guarantee that a model will never misinterpret anything. What I wanted to avoid was the store returning a sentence from the past as if it were a present instruction.

The length of what we can give a model is also limited, so we have to select the necessary material first and recognize cases where required information is missing. Even then, the bundle is only the result of reading the state at one point in time, with no guarantee that it is current for later work. Phase 0 designed this principle; how to actually assemble and reread the required information and reference material is covered later, when Context Assembly is implemented.[^3]

## Giving the work back to Claude

Suppose we gave Cursor a Context Package and asked it to do the restore test. While it was working, Claude's limit reset. Claude's earlier conversation still holds the record from before the restore test was written, but Cursor may already be writing it.

Sharing memory is not enough in this case. We have to check who is responsible for the work now, how far it has progressed and whether a request started earlier still has permission to make changes when it arrives late.

When Cursor takes over, it checks the intermediate record (checkpoint) Claude left and accepts the handoff. Two numbers can be used here. The Revision checks whether the task state I read is still the latest, and the Fencing Token checks whether I am the one who currently holds the right to do the work.

Say Claude hands the work to Cursor while holding task Revision 4 and permission number 2. After the takeover, these become Revision 5 and permission number 3. A request Claude prepared earlier still contains 4 and 2, so it must be rejected. Matching numbers alone are not enough, either; authentication, access rights, the assignee and expiry must also be checked.

![An example comparing a late save request from Claude with the latest task version and permission held by Cursor](/diagrams/zae-vis-phase0/handoff-return-timeline-r2-en.svg)

**[Figure 6] Expiry of earlier permission** — Claude's return does not bring its earlier permission back to life.

We must not change only the assignee and leave the task state or checkpoint as it was. The task state and the permission at the time of takeover have to be updated together, and we need a structure that does not apply a takeover request twice if one that was already processed is sent again. The work does not end just because the permission to do it has expired, either. The concrete storage boundary and concurrency checks were left as a problem to implement in Phase 1.

And if Cursor wrote the test code but has not run it, the work cannot be called complete yet. If an environment problem blocked the run, that reason must be recorded too. We need to distinguish work that is not started, in progress, blocked, completed and cancelled, and be able to check the actual completion criteria.

To give the work back to Claude, we can request a new handoff based on the latest checkpoint Cursor left. Rather than rewinding the old Claude session, this continues from the latest shared task state. It does not make different models code in the same way, but it can help them understand the goal, the rules and what has already been tried by the same standard.[^4]

## A service that manages knowledge, not one that runs agents

What I wanted at first may have been a tool that summarizes conversations well. But with a little more thought, I had to consider the nature of the memories to store, the current state and who is allowed to change it, all together.

Say Cursor proposes, “WAL looks like the cause of the failure.” Is the ability to look up whether the restore test has finished enough reason to store that guess as a verified fact? When a proposal arrives, we check its source and the right to propose, and keep it as a candidate. When approving it, we also check that the record has not changed in the meantime. If the request is to hand the restore test to another AI, what we check is the current assignee, the task state and the right to hand it off. Search engines and models can find material or infer causes, but they do not change the authoritative data directly.

<figure class="article-figure"><a href="../../../../../diagrams/zae-vis-phase0/memory-f7-r2-en.svg" target="_blank" rel="noopener"><picture><source media="(max-width: 640px)" srcset="../../../../../diagrams/zae-vis-phase0/memory-f7-r2-mobile-en.svg"><img src="../../../../../diagrams/zae-vis-phase0/memory-f7-r2-en.svg" alt="A structure in which Claude, Cursor and other AIs refer to the same records through a common interface and management rules"></picture></a><figcaption><strong>[Figure 7] Structure for managing shared knowledge and state</strong> — Even when the AI changes, lookups, proposals and handoffs go through the common interface and rules. Work continues from the shared records. Conceptual diagram of the Phase 0 design.</figcaption></figure>

By separating the role that is good at computation from the role that manages information correctly, we can change models without changing the storage rules. The core rules were also designed not to depend on a particular database library (ORM) or LLM SDK.

Of course, there is more information to manage and more to implement than when we leave records in files. In Phase 0, I checked a test that runs two connections in sequence against the existing Node.js store, along with some behavior for handling duplicate input. I did not verify migration of all existing records, the full process of changing knowledge, generation of actual packages or search performance, automatic handoff or parallel load, or recovery after expiry. How to handle changes to the database and files together also remained a problem to verify in later implementation.

What I have set out here is a design direction for being able to continue earlier work whichever AI I use. Thinking about this structure also left me with another question: whether the six perspectives on knowledge I defined at the start will stay valid forever. In the next article, I want to look at how to respond when I change my mind and want to change the classification of knowledge, or its very meaning.

[^1]: [Knowledge classification design](https://github.com/zae-park/zae-vis/blob/dc4f50e16dcef1d5006a4ddcfbf2e26356189a75/docs/v2/knowledge.md) and [detailed structure diagram](/diagrams/zae-vis-phase0/v03-r2-panel-layout.svg) (in Korean). The physical storage structure was undecided at the time.

[^2]: [Review of the existing code and the problems found](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/audit.md).

[^3]: [Detailed design of information delivery](/diagrams/zae-vis-phase0/v05-panel-layout.svg) (in Korean) and [knowledge and task state design](https://github.com/zae-park/zae-vis/blob/6e27d43f57d76c556fc1934e4f728844e6670c25/docs/v2/domain-spec.md).

[^4]: [Detailed handoff flow](/diagrams/zae-vis-phase0/v07-panel-layout.svg) (in Korean), [overall system design](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/architecture.md) and [Phase 0 verification record](https://github.com/zae-park/zae-vis/blob/1d8344713ee88c194d846d6e3c43f07315cd92e0/docs/v2/phase0-exit.md).
