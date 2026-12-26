---
name: cloudy-email
description: Build or review Cloudy.Email transactional email previews and test idempotency offline. Use for welcome, verification, password reset or order confirmation simulations. Excludes live delivery and campaigns.
---

# Cloudy.Email previews

Find the requested event and the existing server-side email adapter. For a demonstration, run the bundled example without editing the project. For an integration, keep preview code separate from the live transport. Preserve existing authentication, website boundaries and production behavior.

Run with Node.js 22 or later from the project root.

```sh
node .agents/skills/cloudy-email/scripts/simulate.mjs welcome
```

Use the installed skill's directory if it was moved. Replace welcome with verification, reset or order as needed. Only pass a listed event name. The helper uses fictional data and an in-memory store per run.

## Integrate a preview

- Follow the project's test conventions. Import createTransactional from the bundled scripts/handler.mjs in a server-side fixture. Use scripts/simulate.mjs as the executable example. For a standalone project, copy both files together into a new test directory and use relative imports.
- Render the project's template with fictional inputs, inert example.invalid links and example.com addresses. Pass a Request directly to the in-memory handler. Use from, to, subject and at least one of text or html. Keep synthetic headers in the fixture. Never read secrets, fetch URLs, invoke account actions, enqueue deliveries or switch to a live provider.
- Keep one idempotency key per event within a website. An identical retry must return the original ID and replayed true. Changed content under the same key must produce HTTP 409. Use a new key for a distinct event.
- Test the adapted fixture as well as the bundled example. Stop on any unexpected result. Report simulated status, zero credits, replay and conflict outcomes, and distinguish local tests from hosted verification. Offline tests cannot prove sender ownership, authorization or inbox delivery.
