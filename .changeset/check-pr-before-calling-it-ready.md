---
"@maestria/agent-plugins": patch
"@maestria/opencode": patch
"@maestria/pi": patch
---

The agent now loads its pull request checks before telling you a PR is ready or mergeable, not only before marking it ready, so a missing review or missing screenshots are caught first.
