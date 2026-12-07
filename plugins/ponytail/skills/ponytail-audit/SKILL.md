---
name: ponytail-audit
description: Audit quality across a repository, package or folder when the user requests a Ponytail audit.
---

# Ponytail audit

Produce a read-only audit of the requested scope, defaulting to the current repository. Follow the chosen project workflow and retain its required reviews. A request for findings authorizes investigation; ask separately before applying a fix.

1. Map entry points, dependencies, build or deployment configuration, tests, and the expected workload. Follow the important paths from input through persistence to output. On a large repository, prioritize operations where failure loses data or affects many users. Name the scope actually examined.
2. Check in order: wrong results or crashes; security and data loss; behavior under concurrent or large workloads; risky logic without a meaningful test; measured or traceable slow paths; unnecessary code or dependencies. Before recommending deletion or consolidation, check dynamic references, config, tests and callers. Treat a marked shortcut as a deliberate decision unless the expected workload exceeds its limit.
3. Include a finding only with a concrete trigger and consequence. Cite `file:line`, the smallest fix that preserves the surrounding behavior, and a way to verify it. Distinguish observed behavior from assumptions about scale.
4. Report in plain Indonesian. Open with what the repository does and the assumed load. Rank and number findings under `Harus diperbaiki`, `Sebaiknya diperbaiki`, and `Opsional`, skipping empty groups. Report at most 20 and state how many lower-priority findings were omitted. Close with what to fix first and what was not checked. If no finding survives verification, summarize the scope that passed. Give possible reductions in lines or dependencies only when supported by the evidence.
