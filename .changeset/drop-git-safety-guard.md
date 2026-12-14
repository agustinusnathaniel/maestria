---
"@maestria/agent-plugins": minor
"@maestria/opencode": minor
"@maestria/pi": minor
---

maestria no longer asks about git commands. The git-safety guard (commits or pushes to protected branches, force pushes, commands that discard work, and hook bypasses) is removed on every host, so git approval is only your host's permission setting. The environment-dump, generated-file, and email gates stay. On OpenCode the environment-dump guard now also catches a dump inside a pipeline or command list, which it previously missed.
