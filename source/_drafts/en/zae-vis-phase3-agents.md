---
title: "Connecting Different AI Agents to One Knowledge System"
lang: en
translation_key: zae-vis-phase3-agents
date: 2026-12-20 12:05:00
tags: [zae-vis, AI Agent, MCP, Knowledge Management]
categories: AI Infrastructure
project: zae-vis
series: AI Agent Memory
series_order: 5
summary: A common access path, per-agent permissions and verification with actual MCP clients.
series_group: Phase 3
series_group_title: Connecting agents
---

Imagine analyzing an experiment with <span class="tool-mention tool-mention--cursor">![](/img/tool-icons/cursor.svg)Cursor</span> and asking <span class="tool-mention tool-mention--claude">![](/img/tool-icons/claude.svg)Claude Code</span> to review the preprocessing code. If I left the results and the reasoning behind them in zae-vis during the analysis, I want Claude to be able to read them without my copying everything over again. Conversely, if Claude discovers a new fact, I would like to see it the next time I open Cursor.

zae-vis is less a service for collecting conversations with particular AI models than a project for managing the knowledge and task state that several tools read and use in common. It manages, separately from any conversation, things like how the experimental data was organized, which figure was approved as the final result and which experiment should come next.

If each AI tool holds this information only in its own conversation, the same explanation has to be repeated every time work moves. It can easily happen that I told one agent an earlier result was wrong while another still remembers the old figure. Nor is the problem solved by collecting every tool's conversation in one place and having the latest message read, because nothing guarantees that the content of a recent message is an approved fact.

That is why Phases 1 and 2 covered everything from the conditions that identify knowledge to its sources, its Revisions (change history) and how new content is proposed, reviewed and approved. How, then, should several AI tools get access to these records? It might seem enough to let every tool read the same SQLite file directly. But each program would then have to be changed whenever the structure of the stored data changed, and each would have to implement for itself how far it may read and what it may modify. The knowledge management rules I had worked to build would have to be reimplemented by every program that uses them.

Phase 3 unified the way the store is accessed, while recognizing that the agents do not have to do the same work or hold the same permissions. Each tool keeps reasoning and writing code in its own way; only when it reads or proposes knowledge does it use the same rules. Let's first look at what sharing the same record means in concrete terms.

## Reading the same knowledge from different tools

Return to the accuracy record from the previous article. Say it was first recorded as 90%, then corrected to 92% after an error in processing the evaluation data was found and accuracy was recomputed under the same evaluation conditions. An agent running a follow-up experiment will want the corrected value, but an agent trying to explain why the earlier experiment went the way it did will want to see what was decided on the basis of 90% at the time.

First of all, the two values should not be stored as different knowledge. They are the same accuracy of the same experiment; only the history of correction differs. Whether 90% or 92% is returned should then depend on the purpose of the lookup, not on the tool used. With plain files, we could overwrite with the latest content or keep the older file separately, but then we would have to work out which document corresponds to knowledge at which point in time. By using the Revision structure already implemented, a client can read the current value or select a specific Revision. If an AI arriving for the first time does not know the ID of a piece of knowledge, it can also find it in a list and look it up.

What matters here is not making two tools always receive the same string. I need to be able to find which records I may see, distinguish their latest content from past content and, if necessary, check the evidence for a value. From the result 92% alone, for example, I cannot tell whether the evaluation data changed or the record was simply corrected. If it is the accuracy of another experiment measured on separate evaluation data, it should be managed as a different fact in the first place. If it corrects a wrong result for the same experiment, the history should remain within one record. This distinction is not something each tool should define again; it is handled by the knowledge management model built earlier.

## Keeping the meaning of a request the same across tools

If they all use the same server, it might seem that every client could just call HTTP directly. In an analysis program I write myself, stating the server address and the request is convenient; for a quick check in the terminal, a simple command is easier. For an AI agent, it is more natural to register the available tools and let the model call them when needed. Providing an access method suited to each environment is more useful than forcing a single transport.

But I want to avoid implementing three knowledge management systems just because there are three ways in. If one returns the latest value when the Revision is omitted and another returns the value first registered, the results differ by tool even though they share a store. Worse, if the permission check for knowledge is fixed in only one of them, the others may allow reading data that should not be accessible.

Instead of exposing files directly to external programs, I made a local HTTP server the common access point. Requests reach it through a CLI from the terminal, and through MCP from clients that support connecting tools. MCP (Model Context Protocol) does not implement a new AI model; it is a protocol that connects AI applications so that they can discover and call the tools of external programs. Neither method gets its own rules for looking up knowledge. The server interprets the same request.[^1][^4]

For example, a person rechecking a past result in the terminal can request Revision 1 of record A, while an agent using MCP requests the current value of the same record A. It makes no difference if the CLI reads the latest value and MCP the earlier one. Both requests are processed by the same server and read a single stored history of knowledge. The part of a request that has nothing to do with transport, namely which record to read and as of when, becomes the common agreement. Take the actual lookup request `get_knowledge`: it specifies the ID of the target record and, if needed, a Revision. Whether typed in the CLI or passed by an MCP tool, these two pieces of information mean the same thing. Looking up task state likewise follows a common rule of specifying the project and the task.

This contract covers not only what is requested but also what input the server will accept. If Revision is given as the string "1" instead of the number 1, and one tool converts it while another passes it on unchanged, then the interpretation of input differs by client. The server checks the format and version of a request and clearly rejects formats it does not support. The version is explicit so that the meaning of existing requests does not change silently when new features are added. This is also why the existing lookup contract can be kept when Phase 4 adds a separate context lookup.[^4]

![A structure in which CLI and MCP requests look up one record on the same server](/diagrams/zae-vis-phase3/shared-record-r4-en.svg)

**[Figure 1] Knowledge shared by different tools** — Two tools read one hypothetical experiment record A, each for its own purpose. The arrows show the direction of requests, and the returned values are shown at each tool. This is not a structure with separate stores or different lookup rules.

With the access boundary separated in this way, connecting yet another tool later does not require that tool to reimplement what a Revision means or the rules for checking evidence. It still has to fit the features and request format the server provides. That cost of connection remains, but it reduces the problem of each agent interpreting the meaning of stored knowledge differently. If a new agent appears, for example, or a connection other than MCP becomes necessary, a new adapter only has to pass on common requests and receive responses. Offering a new feature itself means extending the server and the contract together, but the permissions and history of existing features do not have to be reimplemented for each new tool.

Having one server does not mean that every client should receive the same response, of course. Even when two clients look up the same record at the same Revision, one may be allowed to read it and the other not, if their access permissions differ. What is shared here is not all the data but the way data is handled.

## Being able to read does not mean being allowed to change

Suppose an AI analyzing an experiment found in the logs that the validation set had 120 cases. Having this recorded automatically would be convenient, but if the AI had mixed up logs from different experiments or read only part of the data, wrong knowledge could be passed on to later work.

If every record had to be entered by a person, on the other hand, facts found by an AI would have to be copied over by hand. So I kept the separation of proposal and approval from Phase 2. The AI proposes the fact it found together with the source of the logs or data that support it, and the server stores this as a candidate for review. The user is left with the information needed to see what was proposed and what evidence was read. Successful receipt does not change existing knowledge. In this example, what remains is the value of 120 validation cases, which experiment the fact is about and the original evidence in which the figure was seen. The reviewer can check the figure in the original log and judge whether it agrees with current knowledge. Unlike simply passing the number 120 to another agent, this preserves the grounds for using the fact in the next task. At present, external agents can propose new facts but cannot freely modify existing records or approve anything.[^4]

Let's make this difference a little more concrete. Suppose Claude read the experiment logs and proposed that the validation set had 120 cases, while Cursor, reading other material from the same experiment, found the figure 150. If the output of both agents went straight into one record, the value written later could overwrite the earlier one. But comparing the figures alone hardly tells us whether the two results concern different data splits, whether one counted only part of the set or whether one is simply wrong. It is therefore better to keep the source of each, even when they arrive as separate proposals, and let the user judge which to accept as knowledge. The point is not to restrict AIs from collecting new facts but to manage when their results are passed on to other agents.

Separating proposal and approval does create a little more work for the user. Requiring approval even for temporary analysis results that need no review each time could make recording more of a chore. But if the candidates shown to the user for review are kept apart from the project's current knowledge, collecting candidates can be left to agents while existing knowledge is protected from arbitrary change. Phase 3 kept this boundary as it was.

Is it all right, then, to give several agents the same connection information? For a tool that only analyzes results, lookup is enough, while a tool that collects new facts also needs to propose. Using the same project is no reason to give every tool the same permissions.

| Hypothetical role | Lookup | Propose new facts | Approve |
| --- | --- | --- | --- |
| Code review | A only | Rejected | Rejected |
| Result collection | A, B | A only | Rejected |

A and B in the table are different projects. Let's read the same accuracy record of project A with both profiles. Given the same `asset_id` in `get_knowledge` and no version, both receive the current value, 92%. Now what happens if each submits the validation set size of 120, found in the logs of the same experiment, with its evidence through `propose_knowledge`? The request from the code review profile is rejected. The result collection profile can propose the new fact, but accuracy is still 92% after it is received. This request is for creating a candidate for a new fact. Correcting an existing record or approving a candidate goes through separate permissions and procedures.[^4]

When dividing permissions, the role actually assigned matters more than the name of the tool. If Claude reviews only the code of project A, for example, and Cursor analyzes experiments in A and B, there is no reason to give the two connections the same lookup scope. Even within one project, permission to submit new facts can be granted separately. A program does not gain permission just by setting its name to Claude or by stating in a document it sends that it has approval rights. The server decides on the basis of the issued profile and its current allowed scope.

How, then, should actual access permission be tied to an agent? We could grant it by tool name, or create a separate identity for each conversation. Names can be edited by the user or set arbitrarily by a program, and if a new identity appeared with every conversation, it would be hard to trace past requests from the same connection. If every client shared the user's credentials, on the other hand, it would not only be hard to tell which connection wrote a proposal but also risky, since approval might be exposed too.

So an independent agent profile is set up for each local connection, and the user grants it permissions of the scope it needs. The server verifies the connection's credentials and determines the acting party, so writing in a request that one is an administrator has no bearing on permission. And when the authentication key of a profile is replaced, its identity and past request history are kept. The name of the tool, the party actually accessing the system and the permissions currently granted are treated as different concepts.[^5]

With separate profiles, disconnecting a tool that is no longer used does not require stopping the others. Because the server checks the current allowed scope at the time of each lookup or proposal, permission obtained in one project cannot be used in another. Copies of data already delivered cannot be recalled, though, so it is important to grant only the necessary scope when first connecting.[^2]

Checking permission just once when a request is received is not enough here, because the user may revoke it after a read request has started and before the result is returned. Reads check permission again just before sending the result, and storing a new proposal checks the current permission before the actual change is made. This does not cancel work that has already finished, but having connected before the revocation must not by itself allow an agent to keep reading knowledge or storing proposals. It is also why permission management is applied in common on the server rather than left to the goodwill of each agent.

## Trying again after the connection drops

Suppose an agent proposed the fact above, that the validation set had 120 cases. The server may already have stored the proposal when the connection dropped, so that the agent never received the success response. What happens if it sends the same content again? The server needs a way to tell whether this is a second proposal that happened to find the same content or a retry of a request already received.

The simplest approach is for the user to open the list of proposals and check whether it was already received. But if a person has to check the list at every network error, collecting proposals automatically loses much of its point. Nor can duplicates simply be removed because a proposal with the same content already exists. When different agents found the same figure independently, it may be more useful to see each of their sources. We have to distinguish duplicate knowledge from the same request sent once more.

The Receipt (a record of the result of processing), which Phase 1 used to link a request to its outcome, can be used for this problem too. If the request is sent with the same identifier K and content P as the first time, the server can compare it with the one it received earlier and return the existing result. If different content arrives under the same identifier, it does not match the stored result and is rejected. The aim is to handle safely the case where the request was received and only the response was lost.

![A timeline example in which the success response is lost and the same Receipt is returned](/diagrams/zae-vis-phase3/retry-timeline-r5-en.svg)

**[Figure 2] Retrying when only the response was lost** — In this hypothetical case, the fact that the validation set had 120 cases has already been received as a pending proposal. The success response was lost, and sending the same K and content again does not create a second proposal. The figure shows a normal retry with read permission currently in place.

Keeping the value that identifies a request means that we do not have to treat network errors and actual processing failures as the same thing. Changing the value from 120 to 150 and submitting it again, however, is not a retry. If different content arrives under the same K, it is handled as a conflict without changing the meaning of the existing Receipt. To propose a new fact separately, it has to be identified as a new request.

Permission at the time of the retry also has to be considered. If an agent whose permission was revoked were given the earlier response just because the request had already been received, revocation would lose its meaning. So the fact that a request was processed in the past is kept apart from whether its result can be viewed now. The identifier of the request itself can be kept even if the authentication key is replaced. It still holds that the content of a Receipt can be read only within the permissions that remain.[^3]

Using the same identifier K does not always make requests identical, either. Even if Claude and Cursor each used the key K, they are different requests if submitted from separate profiles. When the same key is used in different projects, the scopes are likewise distinguished. Conversely, if the same profile sends the same content in the same scope again, a changed connection or authentication key must not by itself produce one more proposal. Because a record of processing each request is preserved together with the data, whether it was received can be confirmed even after a temporary connection failure or a server restart.

## What was confirmed with different clients

When different tools read the same synthetic knowledge, the current value and the past history should be the same. When each proposes from its own profile, on the other hand, different Receipts should result even if the request keys are the same. The scope confirmed in the [interoperability test of two clients](https://github.com/zae-park/zae-vis/blob/9aa151cc/backend/tests/test_agent_interop.py) and the Phase 3 exit record divides as follows.[^3][^1]

| Client | Behavior confirmed at the time |
| --- | --- |
| MCP Inspector | Lookup, proposal, retry |
| MCPorter | Lookup, proposal, retry |
| Codex CLI | Registration, reading settings |
| Claude Code | Registration, stdio connection |

MCP Inspector CLI 2.20.0 and MCPorter 0.18.0 read the same current Revision, past Revision and evidence using different profiles. The Receipts of two proposals submitted with the same key differed, and a request sent again from each profile matched that profile's first result. After access from the Inspector side was blocked, MCPorter could still read and propose.

What mattered in this verification was not simply confirming one tool's success and then the other's. It was confirming that the two tools share the meaning of the same data, and that a change in one's permissions or connection does not affect the other's results or the history of the knowledge. The exit test also set up a situation in which the connection is cut before the body of a success response is read, the server is restarted, the key is replaced and the original result is then confirmed. At the time of receipt, no new approved knowledge was created, and the content of existing knowledge did not change. Even when a document contained a sentence telling it to approve, the server treated that only as data in the proposal.[^3]

In particular, a server name appearing in the settings is a different matter from a model finding evidence on that server and answering with it. For Codex CLI 0.172.0-alpha.2 and Claude Code 2.1.353, which were registered in a temporary environment, I did not test the process in which the model itself looks up knowledge and carries on the work. OAuth integration with external servers was also excluded from this scope.[^1]

With what has been implemented so far, there is less need to copy the same records to each new agent. It remains true, though, that models work in different ways and may reach different judgments from the same information. The aim is not to run models on the user's behalf or to guarantee that their judgments are right, so I concentrated first on letting each tool read current knowledge and its evidence by the same standard and leave proposals. But when starting a task, does an agent already know the IDs of the knowledge it needs? If it does not know which rules to look for from an earlier conversation, a lookup feature is hard to use well. And another agent may already have changed the state after the work began. Phase 4 looks at how to distinguish and deliver the information that is essential for starting a task and the reference records to read in addition.

[^1]: The verification tools were MCP Inspector CLI 2.20.0, MCPorter 0.18.0, Codex CLI 0.172.0-alpha.2 and Claude Code 2.1.353. Review of managed key issuance is limited to POSIX environments. [Scope of verification by client](https://github.com/zae-park/zae-vis/blob/9aa151cc/docs/v2/capabilities.md).
[^2]: [Agent permission design](https://github.com/zae-park/zae-vis/blob/9aa151cc/docs/v2/adr/0021-agent-grants.md).
[^3]: If READ is revoked, reading the body is restricted; if PROPOSE is revoked as well, looking up the Receipt is also blocked. [Earlier retry design diagram](/diagrams/zae-vis-phase3/retry-design-r2.svg) (in Korean), [Phase 3 exit verification](https://github.com/zae-park/zae-vis/blob/9aa151cc/docs/v2/phase3-exit.md).

[^4]: The actual request formats, including request v1.0, `get_knowledge`, `list_knowledge`, `get_task` and `propose_knowledge`, are set out in the contract document. [Earlier MCP/CLI connection diagram](/diagrams/zae-vis-phase3/access-design-r2.svg) (in Korean), [common agent request contract](https://github.com/zae-park/zae-vis/blob/9aa151cc/docs/v2/adr/0019-agent-contract.md).

[^5]: [Local agent profile and identity design](https://github.com/zae-park/zae-vis/blob/9aa151cc/docs/v2/adr/0020-agent-identity.md), [common access implementation](https://github.com/zae-park/zae-vis/blob/9aa151cc/backend/src/zaevis/interfaces/agent_access.py), [Phase 3 design and exclusions](https://github.com/zae-park/zae-vis/blob/9aa151cc/docs/v2/phase3-design.md).
