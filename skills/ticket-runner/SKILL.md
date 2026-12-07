---
name: ticket-runner
description: Run explicitly approved tickets in OpenCode and verify integration before starting dependent work.
disable-model-invocation: true
---

# Ticket runner

Start only on the owner's explicit request to execute named tickets. A roadmap, a ready label, a review or a request for advice is not a start signal. Speak to the owner in Indonesian; send standalone English assignments and request worker reports in Indonesian.

## Before dispatch

Use the existing roadmap or authoritative ticket and specification. In the intended worker directory, read the applicable project instructions, identify the actual workflow entry point, and check required skills by ID **and source** in the location's catalog. Verify any required MCP connection and permitted operation there. Follow the owner-selected or project-required workflow, including its decision, review and human acceptance gates. With no framework, work directly against the criteria. If requirements conflict, a required source is missing or shadowed, or a worker cannot perform a gate, stop that step and resolve it with the parent. Do not install a substitute.

For each requested ticket, inspect the prerequisites in the **consumer's baseline**, including uncommitted or ignored artifacts that a worktree might lack. Record the canonical project root, worker root, starting revision or file baseline, existing changes, edit surface, caller checks and integration method. Give an isolated worker only the required approved artifacts; keep the canonical tree outside its write scope. Protect unrelated work.

Confirm the approved wave in Indonesian: IDs, roots, execution mode, workflow, permitted effects and data recipients, worker count, model budget, acceptance criteria, checks and integration method. Reuse approval if it covers these particulars. Otherwise ask before creating worktrees, launching workers or editing. Verify the exact `provider/model#variant` from the approved assignment against the worker location's catalog and authorized account; if no variant exists, record the model alone and why. Keep access evidence separate from remaining quota (report unknowns). A provider, model, variant or cost change requires specific approval. Preserve the parent's model, variant and context settings.

## Bound the worker before sending work

Use one native `general` subagent by default. Its built-in rules deny `subagent`, but leave other powerful tools available. The parent's launch permission is not the child's tool policy. Use an already approved location with a **default-deny worker allowlist**. For example, this location permits one project skill, two input files and one edit target; the parent owns the checks:

```json
{
  "plugins": ["-opencode.tools"],
  "agents": {
    "general": {
      "permissions": [
        {"action": "*", "resource": "*", "effect": "deny"},
        {"action": "skill", "resource": "project-verification", "effect": "allow"},
        {"action": "read", "resource": "src/format.txt", "effect": "allow"},
        {"action": "read", "resource": "consumer/contract.txt", "effect": "allow"},
        {"action": "edit", "resource": "src/format.txt", "effect": "allow"}
      ]
    }
  }
}
```

Substitute the approved ticket's real targets. This is a location configuration example, not a global installation step: changing a shared `general` affects other sessions. In 2.4.4 the example disables `opencode.tools` **in the isolated location** because permitting file edits also advertises its worktree-removal tool. Use the location's model catalog API if its model-list helper is unavailable. If another workflow needs these helpers, do not disable them in its shared location.

Compare the effective location, agent and session rules, saved approvals, enabled plugins/tools and account rights with project restrictions. Later agent/session rules can widen an earlier restriction. Only permit effects the project **and** the owner allow. Keep controls and executable configuration outside the worker's edit surface. If a tool can act outside the assignment (including shell, Code Mode, browser, MCP writes, automation or session/worktree controls), withhold it. Review formatter, hook and test execution in their actual environment; run checks under separate, bounded authority when they execute worker-controlled code.

Check the parent's admission for `subagent:general` and the prospective `general` rules at the launch location. Native session permission requests (`POST /api/session/{id}/permission` with `action` and `resources`; `agent` for an agent-specific check) distinguish `allow`, `deny` and a real pending `ask`. Resolve an `ask` only for the authorized action; never approve a probe or invoke a forbidden operation to test it. Check positive inputs/edits as well as denied delegation, external actions, unrelated edits and out-of-root access. Check the exposed tools: denying `execute` alone does not deny its directly listed tools. If confinement, destination or launch authority cannot be verified, stop before dispatch; do not substitute a shell/API launch.

## Dispatch and supervise

1. Reconcile live workers and pending launches; reserve one slot for this ticket. Parallel work needs independently ready tickets, disjoint write scopes in verified isolation, stable contracts, a shared resource budget and an approved integration order. Reserve test capacity separately: **at most two local test workers total**, including the parent, all children and test-runner subprocesses. Use one if capacity is unclear. Get the owner's approval up front for a full suite only when the workflow requires it.
2. Launch through OpenCode's `subagent` tool from the **approved execution root**. New native children use the parent's location; this tool has no `cwd` argument. If the intended worktree differs, first establish an approved supervising session at that root or stop. Pass `agent: "general"`, a ticket-specific `description`, and the owner's approved `model` as structured `provider/model#variant` metadata. Keep model and fallback choices out of the worker prompt.
3. Start with a receipt: ask the child to identify the ticket, root and applicable project skill, without editing. Record the returned `sessionID`; verify its `parentID`, location, agent, model/variant, actual child permission decisions and receipt in the parent. If they differ, withhold the assignment. Then send the approved English prompt to the **same `sessionID`**: sources and workflow entry point, prerequisite evidence, acceptance criteria, permitted files/operations, skill IDs, budget, tests and expected evidence. The worker sends changes, checks, blockers and new permission requests to the parent; it cannot delegate.
4. Wait for the native child report. A launch acknowledgment, idle state or “done” text does not verify a ticket. On an ambiguous delivery, timeout or interruption, retain the reservation; reconcile the session/job, last delivered assignment, messages and changed files. No resend, new worker or model fallback while the state is unknown. After confirming the worker is no longer running, resume the same child only if scope, root, permissions and budget still match. A material change or exhausted budget goes to the owner.

### Herdr, only if explicitly selected

Verify `hc` and its installed guidance, the live parent `HC_TERMINAL_ID` with `hc get`, and a launchable **OpenCode** profile with the approved root, model/variant and the same enforced no-delegation/side-effect limits. A terminal-launched primary session is not the native `general` subagent. Count live **and reserved** work across the wave; cap Herdr workers at two, subject to any lower approved limit. Launch with a unique name, the verified parent, working directory and notifications enabled. Confirm child terminal ID, actual parent, OpenCode session/model, root and first-task receipt before releasing implementation. Collect the result or blocker at that parent using a bounded return channel; do not grant a worker unrestricted shell to send a report. If identity, delivery, return channel or policy cannot be proved, hold the ticket. Neither path is an automatic fallback for the other.

## Verify, integrate, then release

Inspect actual changes against the starting baseline and every acceptance criterion. Use targeted tests for changed behavior **and affected callers**, plus project lint, type checks and required review. Reuse valid evidence for the same candidate. Diagnose a failing check, repair its in-scope cause on the same ticket and recheck after the last edit. Never weaken the check. Run a required, preapproved full suite **once at the end**; without approval, report it pending.

Integrate only by the approved method. Check the resulting behavior in the **next ticket's actual baseline**. Keep downstream work waiting if a prerequisite exists only in the worker's files, integration failed, or a required review or human acceptance is outstanding. Release the slot after reconciling the finished worker; recheck readiness and authorization before starting the next ticket.

Report in Indonesian: ticket and worker identity, actual changes, checks passed/failed/not run, integration or acceptance still pending, and the next ready action. Only the parent reconciles the exact tracker fields or roadmap entries authorized by the owner, against evidence on the final candidate. Execution or test approval grants no commit, merge, push, publication, deployment, cleanup or tracker mutation.
