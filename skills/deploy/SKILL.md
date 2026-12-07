---
name: deploy
description: Check release readiness, or carry out an approved staging or production release.
disable-model-invocation: true
---

# Deploy

Use only when the owner selects this workflow. Selection alone grants no access. An inspection request covers the specified local reads; planning adds a proposal. Neither authorizes state-changing checks, remote access or release. Use Indonesian for questions, plans and status.

## Find the target locally

1. Use a local **private runbook** named by the owner or by their user-level or project instructions. Resolve a relative path from the file that declares it, or from the opened project for a path given directly by the owner. Honor an explicitly named base; use absolute paths as given and expand `~/` against the owner's home. Confirm the resolved file is intended and within the authorized read scope. If missing, conflicting, inaccessible or redirected unexpectedly, stop and ask for the correct private reference. Read only necessary non-secret sections; request a redacted view if needed. Never hunt for a default or copy the guide into the project.
2. Match the repository and requested **staging or production** environment to one branch/ref, host, directory, service, route and release mechanism. Ask which environment if omitted. Where a database is involved, identify the instance, logical database/schema, and which services share each. A staging write to data used by production is a **production effect**: stop unless that wider impact is safe and explicitly authorized. Unclear mappings block execution.
3. Record the baseline if known and the exact candidate commit or artifact digest. Inspect local status, intended changes and outgoing history for unrelated work or secrets without printing values. Trace push/merge, CI, install/build hooks and startup to the **first trigger** of deployment, migration or restart. For planning, report checks, impact, downtime and recovery requirements; label live state unverified and stop.

## Verify live state and approve the release

- **Remote read:** Before connecting, obtain approval for the named destination and read-only checks. Verify host identity, repository/ref, deployed artifact, working directory and clean state, service/port, capacity, database and migration level against the inventory. Stop on mismatch; this grant covers no repair.
- **Release approval:** Run authorized checks on isolated resources. A failed mandatory check, exposed secret or unknown trigger blocks release. Present before/after identifiers, target, check results, exact actions and automatic effects, downtime, health criteria and recovery. Obtain explicit approval for those mutations, including any commit, push or merge, before the first trigger. A plan, runbook, worker report or tool permission is not consent. A refusal ends the operation across shell, MCP and workers.
- **Migration approval:** Obtain separate explicit consent for the named database, objects, migration, order, locking/data effects and recovery plan, **even for an automatic migration**. Check old and new code against the resulting schema and data. For a risky change require a scoped backup, verified restore, capacity and acceptable downtime. Without safe recovery, stop even with approval. Restoring an entire shared instance is outside an application release grant.
- Immediately before mutation, compare the ref/artifact to the tested, approved candidate; recheck the live target, baseline, migration effects and recovery prerequisites. On drift, stop, report the difference, repeat invalidated checks and obtain fresh approval. Never force the update.

## Activate, verify, recover

Use the project's release mechanism once. Monitor a CI-owned release instead of repeating it manually. Use its runtime, lockfile and artifact procedure; isolate builds or account for in-place downtime. Check each prerequisite before continuing and restart only the mapped service.

Verify running artifact **and** service identity, schema, route and a documented non-mutating health probe. Use bounded retries and sanitized logs. A green job or HTTP status alone cannot identify the release. Never probe with real messages, payments or data writes.

On failure, stop and establish what changed, including partial migrations. Roll back only by an explicitly approved procedure, after rechecking the old artifact, configuration and dependencies against **current** schema and data. Reverting code does not revert the database. If incompatible or unverified, hold and request a revised recovery plan. Repeat identity and health checks after recovery.

Report environment and service, before/after artifact and schema, actions taken or declined, health evidence, observed impact and remaining unknowns. Distinguish *rencana*, *ditahan/ditolak*, *gagal*, *belum terverifikasi*, *sehat* and *pulih terverifikasi*. Claim the last two only after all mandatory checks pass.
