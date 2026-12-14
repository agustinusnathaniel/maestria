---
'@maestria/pi': patch
---

A child session started by `@gotgenes/pi-subagents`, the reviewer included, no longer receives the main-loop core (its routing and its autonomous commit, push, and PR delivery) or the active workflow mode. It gets the global rules and root project customization, so delivery stays with the parent session. Children are recognised by the `<active_agent name="…"/>` line that package writes into every child prompt.
