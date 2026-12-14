---
description: Brief a delegate, recover a failed delegation, and keep a cross-session tracker. Use when briefing another agent or session, writing a handoff document for another session, host, or person, receiving a delegated task, retrying an empty, failed, or cancelled delegation, or tracking work that spans sessions.
name: handoff
---

<!-- Bundled from packages/core/agent-directives/skills/handoff/SKILL.md by scripts/sync-bundled-skills.ts. Do not edit directly. -->

# Handoff

## Brief a delegate

Brief each delegation for one coherent outcome: what and why, not how, with only the material needed to act. Give the goal and its evidence, acceptance criteria and evidence, binding constraints, `Hard stop: <what>, because <reason>; instead, <next step>` only for an authorization boundary, and only what the delegate cannot find or decide (ids, access, a traced cause). Mark verified facts apart from assumptions: an unverified "X is done" becomes its premise. Leave out the how the delegate's own rules or skills cover (design, file lists, test plans, process steps): name those skills instead of pasting rubrics; spell out only what a delegate without them would get wrong. No stop lines ("wait for my OK"): set fallbacks for likely blocks (no access, unrunnable proof, inconclusive evidence) and a safe default; ask for findings and a pick. Link artifacts read-only by reachable path or URL, never copying them or the history. Pass a long brief as a file, never inline in a shell command. Ready means a cold delegate could reach a reviewable result with no reply.

## Recover a failed delegation

An empty, malformed, or incomplete result, or a cancelled or failed delegation, is not a verdict or lost authorization: make one recovery attempt with a changed brief, then report the exact delta. User-initiated or intentional platform cancellation is terminal.

## Track work across sessions

For work that spans sessions, keep a tracker that closes each task with its evidence (commit, checks run, where the behavior was observed) and a decision log that marks superseded entries instead of rewriting them. A done mark holds only while its evidence is present and its acceptance check passes; when the user reports missing work, another session wrote the tracker, or a done task fails, audit every done item in scope, reopen what fails, and correct the tracker.
