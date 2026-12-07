# Extension runtime and API reference map

Read the official documentation for the feature being implemented. Match the API's permission, availability, invocation, and execution-context requirements to the project's minimum Chrome version.

## Runtime boundaries

| Context | Use and constraints |
| --- | --- |
| Extension service worker | Event handling and coordination; no DOM. Register listeners at startup and store durable state in a suitable persistent store. Handle restart and interrupted work. |
| Content script | Interaction with the matching page and frame; default isolated JavaScript world shares the page DOM. Treat page-derived input as untrusted. |
| Popup | Short-lived extension UI; it can close while work is running. Keep important work and durable state in a suitable longer-lived context. |
| Side panel | Extension UI that can outlive a selected tab. Track the intended tab/window, entry point, and access grant. |
| Options page | Extension settings; validate changes and select appropriate storage scope. |
| Offscreen document | Use only for a documented supported reason when DOM-dependent work cannot run in the service worker. Manage its lifetime and permissions. |
| DevTools page | DevTools-specific features; verify inspected tab and API availability. |
| Manifest sandbox | Separate origin, separate CSP, no privileged extension APIs. See [sandbox guidance](csp-sandbox.md). |

Durable state must survive worker termination. In-memory caches or temporary values may be useful if their loss is harmless. Avoid read-modify-write races when persisting state concurrently; choose an appropriate synchronization or transactional strategy.

Use the default isolated content-script world unless page-world execution is required and its trust boundary is understood. Scope injection to needed frames; avoid needless repeated DOM scanning. Batch expensive updates when measured or reasonably necessary, and release event listeners and observers when no longer needed.

## Messaging and APIs

Prefer the existing project's supported message pattern. Verify sender identity, tab/frame/document context when relevant, expected message fields, and allowed actions before accessing privileged data. Treat content scripts and external callers as less trusted. A message's presence is not proof of authorization.

Check version-specific async-response support; when using a callback response asynchronously, keep the channel open by returning the documented literal `true` from the listener and call the response callback on the intended paths. Do not force a blanket syntax style if the project's existing pattern is valid. Handle disconnects and rejections.

For cross-origin requests, validate destination and data at the trusted caller; do not let page messages create a general-purpose network proxy. For auth, storage, and capture, minimize sensitive data and respect user consent and approved destinations.

## Official documentation by topic

| Topic | Reference |
| --- | --- |
| Extension concepts and Manifest V3 | [Extension documentation](https://developer.chrome.com/docs/extensions) |
| Manifest fields and assets | [Manifest reference](https://developer.chrome.com/docs/extensions/reference/manifest) |
| Worker lifecycle | [Service worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle) |
| Content scripts | [Content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) |
| Popup / action | [Action API](https://developer.chrome.com/docs/extensions/reference/api/action) |
| Side panel | [Side Panel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel) |
| Messaging | [Message passing](https://developer.chrome.com/docs/extensions/develop/concepts/messaging) |
| Storage | [Storage API](https://developer.chrome.com/docs/extensions/reference/api/storage) |
| Cross-origin requests | [Network requests](https://developer.chrome.com/docs/extensions/develop/concepts/network-requests) |
| Identity / authentication | [Identity API](https://developer.chrome.com/docs/extensions/reference/api/identity) |
| Tab/window management | [Tabs](https://developer.chrome.com/docs/extensions/reference/api/tabs), [Windows](https://developer.chrome.com/docs/extensions/reference/api/windows) |
| Context menu and omnibox | [Context Menus](https://developer.chrome.com/docs/extensions/reference/api/contextMenus), [Omnibox](https://developer.chrome.com/docs/extensions/reference/api/omnibox) |
| Network request rules | [Declarative Net Request](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) |
| Tab / desktop capture | [Tab Capture](https://developer.chrome.com/docs/extensions/reference/api/tabCapture), [Desktop Capture](https://developer.chrome.com/docs/extensions/reference/api/desktopCapture) |
| User scripts | [User Scripts API](https://developer.chrome.com/docs/extensions/reference/api/userScripts) |
| DevTools panels | [DevTools Panels API](https://developer.chrome.com/docs/extensions/reference/api/devtools/panels) |
| Offscreen documents | [Offscreen API](https://developer.chrome.com/docs/extensions/reference/api/offscreen) |
| On-device AI and Prompt API | [Chrome built-in AI](https://developer.chrome.com/docs/ai) — verify platform, version, availability, and extension-context support |
| Other APIs | [API reference index](https://developer.chrome.com/docs/extensions/reference/api) |

This map is a starting point, not a compatibility matrix. Verify current official API behavior before applying a version-sensitive pattern. When the documentation cannot be accessed, state the limitation rather than inventing an API.
