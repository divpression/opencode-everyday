# Chrome Web Store preparation

This reference applies only to the requested store-related work. For informational questions, answer without writing files. Create or change listing artifacts only within an authorized deliverable. Do not submit or publish without the applicable approval.

## Prepare from evidence

1. Inspect the actual manifest, generated package, user-facing functionality, permission fields, and data-handling code.
2. Explain the extension's actual purpose and behavior accurately. Do not claim a capability, privacy guarantee, or store acceptance that has not been established.
3. Explain each permission and host-access pattern in terms of the feature it enables. Reduce access where appropriate through an approved implementation change; do not invent justifications.
4. Verify what data is collected, stored, transmitted, retained, or shared, including third-party integrations and telemetry. Record unresolved questions rather than making up privacy disclosures. Align the listing, policy, product behavior, and dashboard declarations.
5. Verify current store asset requirements and actual files, including icons, screenshots, descriptions, and any required privacy or support URLs. Do not rely on fixed dimensions or requirements from old instructions.
6. Inspect the release package for unnecessary files, development artifacts, private data, credentials, and remote-hosted code or unsupported runtime behavior. Use a documented build/package command only when the user has authorized that work.
7. Verify readiness within the requested scope. Separate local preparation, package validation, dashboard upload, review, and publication. Store review is an external decision, not a guarantee made by the skill.

If a listing document is requested, reuse the project's existing document. If none exists, use [the optional CHROMEWEBSTORE.md template](chromewebstore-template.md). Do not add a second source of truth.

## Official references

- [Chrome Web Store documentation](https://developer.chrome.com/docs/webstore)
- [Developer Program Policies](https://developer.chrome.com/docs/webstore/program-policies/policies)
- [Manifest V3 requirements](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements)
- [Remote-hosted code](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code)

Check the live policy and Developer Dashboard instructions for the exact release when they materially affect the decision.
