---
name: chrome-extensions
description: "Develop, debug, audit, or explain Chrome extensions and Chrome Web Store readiness. Covers Manifest V3, permissions, extension contexts, messaging, service workers, content scripts, UI, CSP, sandboxing, and store listing preparation. Apply only to extension-related work."
---

# Chrome Extensions

Use this skill for Chrome extension tasks. Work with the existing repository, supported browser versions, and project workflow. Follow the global request scope and approval boundaries. This skill never authorizes file changes or publication on its own.

Resolve references below relative to the `SKILL.md` OpenCode loaded. If the project requires a specific skill path, verify that source and its references. Report a missing or mismatched path rather than using a different copy implicitly.

## 1. Determine the task and extension context

- For questions or research, answer without creating or modifying files. For implementation or an authorized audit, inspect the existing manifest, entry points, build output, and relevant source first.
- Use Manifest V3 for new Chrome extensions. For an existing Manifest V2 project, explain the migration requirements; do not silently migrate it outside the requested scope.
- Identify where each feature runs: service worker, content script, popup, side panel, options page, offscreen document, DevTools page, or sandboxed page. Check the API reference for support in that context and the project's minimum Chrome version.
- For frontend UI work, also use the applicable `modern-web-guidance` workflow. Keep the existing UI and build conventions unless a change is approved.

## 2. Choose the smallest permission set

Read [permissions](references/extensions/permissions.md) before changing manifest permissions, accessing tab metadata, injecting scripts, or implementing optional permissions.

- Do not add `tabs` merely to call the Tabs API. Sensitive tab properties can be available through `tabs`, a matching host grant, or a valid `activeTab` grant.
- Prefer `activeTab` for a feature that acts on a tab following a supported user invocation. Do not assume arbitrary clicks inside a popup or side panel create a new grant. Check the actual target and handle missing or expired access.
- Use narrowly scoped host permissions only when needed for the required operation. Prefer optional permissions for optional functionality. Do not request broad site access as a fallback for an unverified permission error.
- Verify permission-dependent behavior on granted, denied, revoked, navigated, and restricted-page cases as applicable.

## 3. Protect extension execution boundaries

Read [CSP and sandboxing](references/extensions/csp-sandbox.md) for dynamic HTML, previews, untrusted input, dynamic execution, or extension CSP changes.

- Keep privileged extension code free of arbitrary code evaluation and unsafe HTML injection. Bundle executable dependencies with the extension and respect Manifest V3 and Chrome Web Store requirements.
- A Blob URL or `iframe.srcdoc` is not, by itself, an isolation boundary. Do not use either as a replacement for a security sandbox.
- If a legitimate feature needs an isolated execution context, prefer an explicitly declared manifest sandbox page with a restrictive sandbox policy. First consider a solution that does not execute untrusted code.
- Validate message sources, origins when meaningful, message schemas, and allowed operations. Never expose an unrestricted privileged API bridge to content scripts, websites, or sandboxed frames.
- Do not weaken CSP, permission checks, or publication policies to make code run.

## 4. Implement in the correct runtime

Read [runtime and API guidance](references/extensions/runtime-and-apis.md) for the affected context. Follow the official API references linked there for version-specific behavior.

- Register service-worker event handlers at module startup. Persist state that must survive termination; do not rely on global variables for durable state or use artificial keep-alive loops.
- Use content scripts for page interactions within authorized frames and origins. Respect the isolated world, avoid trusting page data, clean up observers/listeners, and avoid expensive DOM work on the main thread.
- Account for popups closing and side panels outliving an active tab. Use explicit supported entry points to open UI surfaces. Keep state and permission decisions aligned with the current tab and window.
- Use the project's verified asynchronous messaging pattern. Return responses only to the intended caller, handle closed channels and errors, and keep privileged operations narrowly scoped.
- Handle API errors and missing capabilities explicitly. Do not add a dependency, offscreen document, permission, or background job just to work around a misunderstood API.

## 5. Chrome Web Store

Read [store preparation](references/webstore/store-preparation.md) for listing, packaging, privacy, or release readiness.

- If the user asks only about listing requirements, policies, assets, or permissions, answer the question. Do not create `CHROMEWEBSTORE.md` or other artifacts.
- Create or update a listing document only when it is requested or included in the agreed deliverable. Reuse the existing source of truth; otherwise `CHROMEWEBSTORE.md` is an optional project-local format. Use the provided [template](references/webstore/chromewebstore-template.md) only for authorized drafting.
- Base disclosures and permission justifications on verified behavior, not guesses. Check current store requirements rather than relying on fixed asset dimensions or stale policy summaries.
- Building or preparing a package does not authorize uploading, submitting, publishing, contacting users, or paying fees. Obtain applicable approval before those actions.

## 6. Verify the affected behavior

Select checks that match the requested work; do not run an unrelated full extension audit for a small change.

- Manifest and build: verify declared entry points, assets, API support, and generated manifest/package contents.
- Permissions: verify least privilege and behavior when access is denied or expires. Check restricted pages and target-tab changes where relevant.
- Security: check untrusted data, CSP, message validation, and isolation boundaries. Test sandbox behavior with harmless input in an isolated local test profile; do not use real user data.
- Runtime: test service-worker restart, popup closure, navigation, or message failures when the change depends on those events.
- Store preparation: verify privacy disclosures, packaged files, required assets, and current policy only within the agreed scope.

Use the existing project verification workflow and resource limits. Report verified results and remaining limitations; a static review is not a browser runtime test.

The procedure and five references are from the `omp-agent-config` curation, distributed under its [MIT license](LICENSE). The references identify the relevant first-party Chrome documentation.
