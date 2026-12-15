---
'@maestria/agent-plugins': patch
'@maestria/opencode': patch
'@maestria/pi': patch
---

The main loop now dispatches any subagent the host offers when you or your project instructions ask for one. Its routing said one reviewer pass was the only split into another context, so agents refused direct requests to use subagents such as OpenCode's `general` and `explore`. Doing the work in the main session and dispatching only `reviewer` stays the default, and the research-only mode still dispatches no subagents.
