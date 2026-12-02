---
"@maestria/agent-plugins": patch
"@maestria/opencode": patch
"@maestria/pi": patch
---

The `diagnose` skill searches for the same cause elsewhere (copied code, sibling handlers, the same misuse) after every fix, not only for shared defects, and the report and PR body state the result as "Similar occurrences: N, fixed in <where>" or "none found, searched <what>". The `handoff` skill's delegation brief sets fallbacks for likely blocks (no access, unrunnable proof, inconclusive evidence) and a safe default, every `Hard stop` names what the delegate does instead of waiting, and a brief is ready when a cold delegate could reach a reviewable result with no reply. The `create-pull-request` skill captures screenshots and recordings only while secret fields are empty or masked, and its ready check reads review bodies and each reviewer's current state, so a "changes requested" review (bots included) blocks even when every thread is resolved and a stale bot review is re-requested. `diagnose` and `create-pull-request` keep their word counts; `handoff` grows by seven words to keep its examples of the how a brief leaves out (design, file lists, test plans, process steps).
