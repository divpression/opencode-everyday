---
name: ponytail-debt
description: List deliberate shortcut comments, including HTML and SQL, when the user asks for deferred work or invokes /ponytail-debt.
---

# Ponytail debt

This is a read-only inventory. Keep the chosen project workflow and its required reviews. Leave code, mode and any persistent ledger unchanged unless the user separately asks for an edit.

1. Search the named folder, or the repository if no folder was named. Honor `.gitignore`; exclude dependencies, caches and generated output. From the selected directory, a starting scan is:

   ```sh
   git grep --no-index --exclude-standard -nI -E '(#|//|/[*]|<!--|--)[[:blank:]]*(shortcut|ponytail):' -- .
   ```

   This covers `#`, `//`, `/*`, HTML `<!--` and SQL `--` comments, with either `shortcut:` or the older `ponytail:` marker. Include other comment syntax used by the project. If the user supplies another marker, search for that literal instead. An empty search result differs from a failed or incomplete scan.
2. Read each hit in context. Count deliberate deferrals in actual comments; skip quoted examples, documentation and keyboard shortcuts. Extract what was simplified, the known limit, and when to revisit. If the author did not state one of these, say so. Attribute a line with `git blame` only if requested.
3. Report in Indonesian. Group one row per marker by `file:line`, with the simplification, `Batas:` and `Tinjau ulang:`. Tag a missing upgrade trigger `no-trigger`. End with the total markers and the number without a trigger. If there were none, say which scope you checked. Ask before saving the report.
