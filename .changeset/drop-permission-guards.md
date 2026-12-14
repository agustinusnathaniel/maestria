---
"@maestria/agent-plugins": minor
"@maestria/opencode": minor
"@maestria/pi": minor
---

maestria no longer asks you to approve commands or edits. The tool-call guards are removed on every host: the git-safety, environment-dump, generated-file, and email-scan hooks in the plugin, OpenCode's shell `permission.evaluate` and `tool.execute.before` hooks, and Pi's git and environment checks on agent and `!` shell commands. Which commands need approval is now only your host's permission setting. The plugin hooks still load the always-on core and `.maestria/` project files, and the Codex reviewer guard still keeps the reviewer read-only. The rules themselves stay in the directives.
