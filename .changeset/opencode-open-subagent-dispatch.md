---
'@maestria/opencode': minor
---

The `maestria` agent may now dispatch any subagent, including OpenCode's `general` and `explore` and your own agents, instead of only `reviewer`. Its `task` permission is `allow`, so dispatch does not prompt. The main-loop directives still send independent review to `reviewer` and keep other work in the main session unless you ask for a subagent.

Subagent sessions no longer receive maestria's delivery policy and workflow modes: a session with a parent gets the global rules only, so a dispatched `general` or `explore` agent leaves commit, push, and PR to the session that dispatched it. If the plugin cannot read a session, it leaves the delivery policy out and logs a warning. The `maestria` agent is now a `primary` agent, so it can no longer be dispatched as a subagent carrying its own delivery duties.
