---
'@maestria/shared-hook-policy': patch
---

Fix hook-policy classifier bypasses: classify `env -S` payloads for environment
dumps, ask on bare `declare`/`typeset`/`readonly` listings, block `git
--config-env core.hooksPath=` hook-path overrides, and unwrap the `doas` prefix.
