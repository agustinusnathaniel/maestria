---
'maestria': patch
---

Speed up `update`, `status`, and `check`: concurrent checks share one latest-version lookup per package, run alongside the host checks, Codex's plugin list is filtered to the maestria marketplace, and one `@maestria/agent-plugins` download serves every host updated in the same run. Interactive `update` shows a spinner while detecting, and offers a platform whose latest version could not be checked instead of reporting it up to date. Concurrent lookups no longer drop entries from the offline version cache.
