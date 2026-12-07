---
name: project-agents
description: Preview or apply approved additions to a project's AGENTS.md while preserving the owner's instructions and workflow blocks.
---

# Add project guidance

**Find the source of truth.** Verify the active project root and inspect its `AGENTS.md`, `CLAUDE.md` and any instruction override. If `CLAUDE.md` exists (alone or alongside `AGENTS.md`), either path is a symlink, a root instruction override is active, or the canonical target cannot be verified, stay read-only. Identify the source and ask the owner to resolve it separately. Never write through a link or create a competing file.

**Verify the gaps.** Use the actual layout, README, manifests, lockfiles, build scripts, CI, tests and applicable domain docs. Inspect local skill descriptions and verify their paths in this project. Distinguish the shipping stack from prototypes and optional dependencies. Propose only project-specific facts a contributor needs: the project map, verified commands with their working directory, conventions, required checks, and relevant local skills with a path and task trigger. Project inspection does not require executing its scripts, installing tools, or starting workers.

**Preserve the owner's text.** Keep all existing lines, order, formatting, links, manual additions and managed blocks. Reserve `## Agent skills` for the project's workflow even in a new file; protect the existing section through the next heading of equal or higher level, including its subsections. Preserve issue-tracker, triage and domain guidance wherever it occurs, and all marker-delimited workflow sections. Put other technical skills outside protected sections. Leave workflow files and global policies alone. Report stale paths, contradictions and missing workflow components separately; a guide preview does not authorize repairing them.

**Preview.** Treat equivalent wording anywhere in the file as covered. Match the existing language and headings; for a new guide use Indonesian unless the project requires another language. Show the exact insertion-only diff for the root `AGENTS.md`, including a proposed new file. If there is no verified gap, report no diff and stop. A draft or audit ends in chat.

**Apply only a reviewed diff.** In a write-enabled workflow chosen by the owner, require approval for this path and these insertions. A closed view, feedback, plan approval, or approval of another effect is insufficient. Immediately recheck the canonical path, file type, baseline content and cited evidence. If anything changed, present a fresh diff and wait. Create only if still absent; use a targeted insertion for an existing file. Verify against the actual pre-edit bytes that only the approved additions appeared, the protected blocks and owner edits remain, and no other project file changed. A repeat on unchanged inputs must propose no addition.
