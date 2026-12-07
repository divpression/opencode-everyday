# Chrome extension permission decisions

Use Manifest V3 and the minimum access required by the feature. Check the exact API, caller context, target tab/origin, and supported Chrome version before changing permissions.

## Decision table

| Need | Start with |
| --- | --- |
| Query tabs or open a new tab without sensitive metadata | No extra permission if the API method permits it |
| Read URL, pending URL, title, or favicon for an invoked tab | A valid `activeTab` grant, if the feature fits that interaction |
| Read those properties for a particular site | A matching host grant, if persistent or optional host access is necessary |
| Read sensitive tab metadata broadly, independent of host grants | `tabs`, only when the feature actually requires that breadth |
| Inject packaged script or CSS on the invoked tab | `scripting` plus a valid `activeTab` grant, when supported |
| Inject on named hosts without a fresh invocation | `scripting` plus appropriate host access for programmatic injection; for declarative content scripts, verify their match patterns and site access |
| Enable an optional capability or site integration | Appropriate declared optional API/host permissions and a runtime request |

`tabs` grants access to sensitive tab metadata; it is not a blanket host permission and does not itself authorize script injection. Host access is distinct from API-specific permissions. Check the documentation for specialized operations such as capture and cross-origin requests.

## Temporary access and UI contexts

A supported invocation, such as clicking the extension action, can grant temporary access to the current tab if `activeTab` is declared. Other supported gestures are listed in the official documentation.

A popup opened by an extension action may use the grant already provided. A side panel may also use a still-valid grant for that tab. An arbitrary click within either UI does not inherently grant fresh access. Track the target tab and handle the absence of a grant, not just the presence of the permission in the manifest.

Same-origin navigation can retain the grant. Cross-origin navigation or closing the tab revokes it; changing the active tab does not automatically grant access to the new tab. Verify behavior for the browser and flow being implemented. Browser-protected pages can remain inaccessible despite permissions.

Example for a feature limited to an explicit invocation: the manifest may declare `activeTab` and, only if injection is needed, `scripting`. A persistent host grant and `tabs` are not inherently required for this flow.

Do not treat `tab.url === undefined` as proof that `tabs` is needed. The property can be missing because access is absent or the field is unavailable. Handle the condition gracefully and check the actual access requirements. Similarly, do not infer that a successful metadata read permits injection.

## Optional permissions

Declare supported optional permissions or optional host patterns in the manifest. Request the narrowest needed access in a documented user-gesture context, before unrelated asynchronous work can consume that gesture. Check the result and handle denial or later revocation. Do not assume a gesture survives an arbitrary asynchronous message hop.

Avoid automatic retries of permission prompts and avoid broadening host patterns merely to fix an error. Explain the purpose and effect of material permission expansion before implementing an unapproved change.

## Verification

- Check required and optional permission fields, content-script match patterns, and any generated manifest.
- Exercise the intended user invocation, missing grant, denied or revoked permissions, same-origin navigation, cross-origin navigation, tab switching, and restricted pages where applicable.
- Check exact metadata and scripting needs independently.
- Re-evaluate store permission justifications when authorized listing work is in scope.

## Official references

- [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)
- [Tabs API and permission model](https://developer.chrome.com/docs/extensions/reference/api/tabs)
- [Declaring permissions](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions)
- [Runtime permission requests](https://developer.chrome.com/docs/extensions/reference/api/permissions)
- [Scripting API](https://developer.chrome.com/docs/extensions/reference/api/scripting)
- [Active-tab tutorial](https://developer.chrome.com/docs/extensions/get-started/tutorial/scripts-activetab)
