# Cloudy.Email for Cursor

Open the extracted project in Cursor. Review .cursor/rules/cloudy-preview.mdc and run npm start in the terminal. Visit http://127.0.0.1:3000/ in your browser.

For a free local preview, use Node.js 22+, run npm test and npm start, then open http://127.0.0.1:3000/. No dependencies or accounts required. Use workspace mode only in an isolated preview environment because it listens on all interfaces.

Edit the fictional copy in messages.js. Use plain text without markup. Reload the page and select Run simulation. Toggle plain text and retry the same event. Expect the same ID and zero credits. Refresh clears the in-memory history. The test credentials and authorization responses are synthetic. Never add customer data or secrets. No hosted provider is contacted.

## Prompt library

### Welcome

In the Cloudy.Email Cursor starter, shorten the welcome message to two sentences. Keep the fictional brand and a single next step. Check the subject, HTML and plain text. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Verify an email

In the Cloudy.Email Cursor starter, clarify the verification action. Check both versions use the same inert example.invalid path and create no account or token. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Password reset

In the Cloudy.Email Cursor starter, add a clear instruction for someone who did not request a reset. Verify no real reset URL or token is created. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Order confirmation

In the Cloudy.Email Cursor starter, add a fictional line item to the receipt. Verify the sample quantity, currency and total agree in HTML and text. Do not touch billing. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Duplicate retry

In the Cloudy.Email Cursor starter, run the same welcome event twice with one UUID. Assert the second result has replayed true, the original ID and one stored record. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Changed request

In the Cloudy.Email Cursor starter, reuse the same UUID for two different templates. Verify HTTP 409 and no extra record. Leave the original intact. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Recipient isolation

In the Cloudy.Email Cursor starter, add a test that submits an extra to field with other@example.com. Verify HTTP 400 and no new record. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Wrong user

In the Cloudy.Email Cursor starter, exercise makeFixture with the stranger fault. Verify the preview is denied before the simulation handler runs. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Rate limits

In the Cloudy.Email Cursor starter, use the limit fault to check HTTP 429. Show a useful local error and verify there is no automatic retry. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Delivery guard

In the Cloudy.Email Cursor starter, use the live fault to return a fake queued response. Assert the preview rejects it with HTTP 502 and never displays success. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Mobile layout

In the Cloudy.Email Cursor starter, check welcome and order previews at 320 and 390 pixels. Fix clipping and keep the HTML and plain text controls keyboard accessible. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.

### Safer links

In the Cloudy.Email Cursor starter, check every preview iframe has an empty sandbox attribute and no clickable links. Preserve the content security policy and inert example.invalid text. Work only in this local simulation with the supplied fixtures. Use fictional data. No network requests, secrets, package installs, deployments or email delivery. Run npm test and report what passed and what remains unverified.