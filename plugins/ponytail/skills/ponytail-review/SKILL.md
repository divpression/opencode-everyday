---
name: ponytail-review
description: Review a diff, branch, pull request or named files when the user selects a Ponytail quality review.
---

# Ponytail review

Give a read-only review. Follow the user's chosen project workflow: this quality pass supplements any required standards, specification, or approval reviews. A verdict does not authorize edits, publishing, or merging.

1. Use the requested target. With no target, review staged and unstaged changes, falling back to the last commit when the working tree is clean. If the baseline cannot be identified, state that limit. Read the diff and the surrounding code, including changed contracts, callers, tests and the documented workload.
2. Trace a concrete input through the affected path. Check correctness, security and data loss, concurrency and expected load, tests that would catch breakage, then substantial costs or unnecessary complexity. Before calling code redundant, verify equivalent behavior and callers. A documented shortcut within its stated limit is a decision; report it if the limit is already exceeded.
3. Verify each finding against the current lines. Record the input or condition, the observed or traceable consequence, the smallest complete fix, and how to verify it. Separate an untested hypothesis from a demonstrated defect.
4. Write the report in Indonesian, in plain language. Start with what the change does. Rank and number findings under `Harus diperbaiki`, `Sebaiknya diperbaiki`, or `Opsional`, omitting empty groups. Give `file:line` for each and explain the effect on a user. End with the verdict and any material gap in verification. If no defect was found, say what you checked. Quantify possible simplifications only when grounded in the diff.
