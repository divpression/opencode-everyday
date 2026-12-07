---
name: modern-web-guidance
description: "Consult the installed Modern Web Guidance corpus before implementing HTML, CSS, client-side JavaScript, web UI, or web-platform modernization/audits. Search for relevant platform capabilities and retrieve guidance using the verified local Node script. Not for backend-only work, infrastructure, or general learning questions."
---

# Modern Web Guidance

Use the installed guide corpus to select compatible, accessible web-platform patterns before implementation or a relevant web audit. Do not treat a newer feature as inherently better than the project's existing solution.

## 1. Use the installed version

- Start with the path of the skill OpenCode loaded for the current project. If the project requires an explicit source, check that the loaded path is the requested file. If it is missing or the catalog picked a different copy, report the missing path and pause the dependent step.
- Resolve `modern-web.mjs` next to that `SKILL.md`. Read [skill-version.txt](skill-version.txt) for the corpus revision. The bundled CLI requires Node.js 22 or newer; it runs locally with search telemetry disabled. Keep the working directory in the project so retrieval honors its browser policy.
- If the script, index, runtime, or requested command is unavailable, identify the missing prerequisite. Do not install, update, or fetch a substitute during the task. For third-party examples in a guide, use the project's reviewed version and dependency policy.
- Use generic pattern names rather than project names, user data, or private source in search queries.

Set `skill_file` to the **absolute path of the loaded `SKILL.md`**. Use that same CLI for follow-up commands in retrieved guides and scanner results. For example, for a confirmation dialog:

```sh
mwg="$(dirname -- "$skill_file")/modern-web.mjs"
node "$mwg" --help
node "$mwg" search "accessible modal dialog"
```

If the result named `dialog` matches, run `node "$mwg" retrieve dialog`. Use comma-separated IDs for multiple matching guides. Keep the same `mwg` value (or set it again) across shell calls.

## 2. Search and retrieve before editing

1. Form a short English query, typically two to five words, describing one UI pattern or web-platform capability. Example: `accessible form validation`. Separate materially different capabilities; exclude framework names and project identifiers.
2. Run the installed `search` command. Choose the relevant results by their descriptions. If results are weak or empty, try one focused rephrasing. Use `list` only when needed and supported, not after a clear match.
3. Retrieve the matching guide IDs. Include a broader discipline guide only when it is relevant and available in the installed corpus. Batch retrieval when supported by that version. If large results are written to a file, read the indicated output with native source tools as needed; do not treat a truncated excerpt as a complete guide.
4. Before writing a component, locate the existing implementation, its callers and their tests. Use the `codebase-memory` skill for structural discovery when the project's graph is available; verify the contract in source. Check version-sensitive APIs against the project's actual versions and official docs. Reuse the component when it supports the requested behavior, including keyboard access and failure handling. Apply the guide's compatibility notes to the project's target browsers.
5. If the installed corpus does not cover the task, report that fact when material. Use appropriate official documentation as permitted by the global workflow; do not invent guide IDs or claim guidance was retrieved.

For a scoped web audit, retrieve guides for the actual feature or risk being inspected. Report only findings supported by evidence. Do not edit unless changes were requested.

## 3. Broad modernization audit only

Use the installed `legacy-scan` command only for an explicitly requested broad modernization or legacy-pattern review. Do not run it for routine implementation, a single feature fix, or a scoped component audit.

If the installed version supports the scanner and JSON output, the command shape is:

```sh
node "$mwg" legacy-scan "$project_root" --json
```

Here `project_root` must be the verified absolute path of the authorized repository or narrower scope. Never scan the home directory or unrelated repositories. Confirm the scan mode does not modify project state for an audit-only request.

- Treat scanner matches as candidates. Verify the relevant source and installed guide's applicability criteria; account for fallbacks, framework constraints, generated/vendor code, and browser support.
- The scanner covers only a subset of the guidance corpus. An empty result is not a comprehensive quality, accessibility, performance, or security audit.
- If modernization edits are authorized, retrieve the matching guidance and make only the approved changes. Recheck affected findings when useful. Do not alter the scanner or remove valid fallbacks to manufacture a clean result.

## 4. Verify and report

Cross-check the behavior through its normal entry point with the project's verification workflow. For a confirmation, exercise cancel, confirm, focus on opening and after closing, and a failed operation. Record which browser and paths actually ran. Distinguish a connected browser from a configured tool or a static review. Briefly identify Modern Web Guidance and the decision it informed when material.

See [attribution and licenses](ATTRIBUTION.md) for the corpus and this local port.
