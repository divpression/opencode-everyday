---
description: Show Ponytail status, change its active level or set the fallback level
---

Ponytail control request: `$ARGUMENTS`. The adapter handles mode changes. Reply briefly in Indonesian. For `status`, report the level from this request's `PONYTAIL MODE ACTIVE` header, or `off` if absent. Distinguish it from the fallback: check only `PONYTAIL_DEFAULT_MODE`, then `defaultMode` in the Ponytail config, then `full`. If the fallback cannot be verified, say so. Do not write mode files yourself. For an unrecognized argument, show the supported forms: `/ponytail`, `/ponytail status`, `/ponytail lite|full|ultra|off`, `/ponytail default <level>`.
