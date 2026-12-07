# Content Security Policy and isolation

## Choose the execution model first

- Prefer packaged, reviewable code and structured data. Render text as text; sanitize intentional rich HTML with an appropriate policy and library or browser facility when needed. Avoid executing user-supplied JavaScript when the feature can be implemented without it.
- Treat privileged extension pages and the service worker as trusted application code. Do not insert untrusted code or relax their Content Security Policy (CSP) to allow arbitrary execution. Use packaged scripts and event listeners instead of inline script or event attributes.
- A page using `iframe.srcdoc` without appropriate sandboxing can share its parent's origin and access its DOM. `blob:` URLs carry the creator's origin; creating one does not create a security boundary. Neither is a substitute for isolation or a way to bypass extension CSP.

## Manifest-declared sandbox

If isolated execution is a genuine requirement, use a sandbox page registered in the Manifest V3 `sandbox.pages` list, e.g. `sandbox.html`. Review both the extension-page CSP and the separately configured sandbox CSP. A manifest sandbox runs with a unique origin and without direct access to extension APIs or unsandboxed extension pages. Keep that separation intact.

- Restrict the sandbox's own policy to what the feature actually needs. Avoid network access, navigation, popups, downloads, forms, and storage access unless the use case explicitly needs and safely handles them.
- Do not enable same-origin access to defeat the boundary. Do not trust the frame merely because it appears inside an extension page.
- Isolation is not permission to execute arbitrary remote logic. Review Chrome Web Store Manifest V3 requirements and any narrowly applicable exception before designing the feature. A general-purpose execution example does not establish compliance.
- Even a correctly isolated frame can consume resources or attempt to leak data over allowed channels. Keep secrets and sensitive inputs outside it; consider resource limits and recovery for runaway work.

## Message boundary

Use a minimal, explicit message protocol for necessary communication. Do not forward arbitrary API names, commands, URLs, or scripts into a privileged context.

- Parent receiver: verify the message came from the intended frame (`event.source`), validate the message type and fields, and correlate replies with the pending request and current frame lifecycle.
- Sandbox receiver: verify the expected parent window and, where meaningful, its known trusted origin. Reject unexpected messages and operations. Do not rely on caller-supplied identity fields.
- A sandbox with an opaque origin may send messages whose origin is serialized as `null`. That string is not an identity check: other opaque-origin documents can have the same value.
- Use an exact `targetOrigin` whenever possible. Where an opaque target requires `*`, send only necessary non-sensitive data to the known window; use strict source checks and a dedicated, scoped message exchange. Do not broadcast secrets or accept a privileged request just because it has the expected shape.
- Keep all authorization for privileged actions in the trusted extension context. A successful sandbox execution must not automatically trigger extension APIs, file changes, network requests, or user actions.

## Verification

Check that the sandbox has no direct access to extension APIs or the privileged parent DOM. Test with harmless fixture input. Check that forged, malformed, stale, and unexpected messages are rejected; check CSP and network restrictions. Verify the current store policy if preparing a distributable extension. Do not claim runtime isolation was proven if the check was only static.

## Official references

- [Manifest sandbox](https://developer.chrome.com/docs/extensions/reference/manifest/sandbox)
- [Chrome sandboxing guidance](https://developer.chrome.com/docs/extensions/how-to/security/sandboxing-eval)
- [Manifest CSP](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy)
- [MDN: srcdoc security](https://developer.mozilla.org/en-US/docs/Web/API/HTMLIFrameElement/srcdoc#security_considerations)
- [MDN: blob URLs](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/blob)
- [MDN: postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)
- [Manifest V3 requirements](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements)
- [Remote-hosted code guidance](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code)
