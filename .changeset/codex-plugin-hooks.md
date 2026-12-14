---
"maestria": patch
---

`maestria install codex` and `maestria update codex` now stage the plugin so Codex loads its hooks. Codex skips plugin hooks for a package whose root `plugin.json` declares the Agent Plugins schema, so it previously ran none of maestria's hooks (project context, the environment-dump, generated-file, and email gates, and the reviewer guard). The published package keeps the schema that portable hosts such as Hermes require.
