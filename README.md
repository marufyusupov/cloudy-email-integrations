# Cloudy.Email simulation starter

## AI app starters

[Cursor](templates/cursor/) · [Replit](templates/replit/) · [Bolt.new](templates/bolt/) · [Prompt library](https://app.cloudy.email/integrations/prompts/)

Download a standalone ZIP from the [integrations directory](https://app.cloudy.email/integrations/) or open any starter folder. With Node.js 22 or later, run `npm test`, then `npm start` and visit http://127.0.0.1:3000/. Each folder includes 12 prompts and platform setup instructions. Simulations use fictional data and run without API keys or package installs.

Use the Supabase Edge Function alone or pair it with the Lovable React panel. No actual message delivery, reset requests, verification tokens, account creation, payment actions, migrations or database triggers are included. Every preview uses fictional Northstar data, reader@example.com and inert example.invalid links. The function has one destination for Cloudy calls, the simulation endpoint. There is no switch to live delivery.

[Lovable setup](https://app.cloudy.email/integrations/lovable/) · [Supabase setup](https://app.cloudy.email/integrations/supabase/) · [Download both templates and the offline demo](https://app.cloudy.email/integrations/cloudy-templates.zip)

## AI coding skills

Use Node.js 22 or later. Choose one folder and copy its cloudy-email directory into the matching project location. Review any existing files before merging. Open a new session in the project.

| Assistant | Source | Project destination | Prompt |
| --- | --- | --- | --- |
| Claude Code | [Skill](skills/claude-code/cloudy-email/) | `.claude/skills/cloudy-email/` | `/cloudy-email Simulate a welcome email offline` |
| Codex | [Skill](skills/codex/cloudy-email/) | `.agents/skills/cloudy-email/` | `$cloudy-email Simulate a welcome email offline` |

[Download the skills and see setup instructions](https://app.cloudy.email/integrations/). To test from this repository without an assistant, run `node skills/codex/cloudy-email/scripts/simulate.mjs welcome` or substitute `claude-code` for `codex`. Available events are welcome, verification, reset and order. Each run checks a simulated message, a duplicate retry and a conflicting change entirely in memory. No credentials, network calls or email credits are needed.

## Try it without an account

Download and extract the linked ZIP for the prebuilt demo. The GitHub source tree contains the two templates and tests. Run the static demo from the demo directory with `python3 -m http.server 51987 --bind 127.0.0.1` and open http://127.0.0.1:51987/. It uses synthetic credentials and in-memory fixtures with the Cloudy simulation request handler. No external network requests. Refreshing clears the replay history.

## Supabase template

1. In your own Supabase project, copy the supabase/functions/cloudy-preview folder. Merge just the function section of supabase/config.toml into your project. Keep verify_jwt enabled. This template targets hosted projects at https://PROJECT.supabase.co with user JWT gateway support and SUPABASE_ANON_KEY. The gateway and the server-side Auth user lookup must both succeed. Do not disable verification to get around a failed check.
2. Use an existing authenticated, non-anonymous test user. Copy the UUID from Authentication → Users. In Cloudy.Email Developers select an existing website and use a simulation key and a verified sending address for that website.
3. Set these private Edge Function secrets in your own project. See supabase/.env.example for names only. Never use VITE_ or NEXT_PUBLIC_ for these values. Keep any private file outside source control.

| Name | Value |
| --- | --- |
| CLOUDY_API_KEY | Simulation key beginning ce_test_ |
| CLOUDY_WEBSITE | Matching lowercase website UUID |
| CLOUDY_FROM | Lowercase verified address, without display name |
| PREVIEW_USER_ID | Allowed Supabase user's UUID |
| APP_ORIGIN | Exact frontend origin including scheme and port if needed, no path or trailing slash |

SUPABASE_URL and SUPABASE_ANON_KEY are read from the Edge runtime. No service role key is needed. Prefer an isolated project for these project-wide secrets. No credentials are needed for offline tests.

4. When ready to use your own hosted project, review its free quotas and run `supabase functions deploy cloudy-preview --project-ref YOUR_PROJECT_REF` from your project. This is optional and changes the target project. Hosted calls use provider quotas. These steps were not performed by the local tests.
5. Copy supabase/preview.mjs into your application. Call it from an explicit test action with an existing signed-in supabase-js v2 client.

```js
import { simulateEmail } from './preview.mjs'

const eventId = crypto.randomUUID()
const first = await simulateEmail(supabase, 'welcome', eventId)
console.log(first.status, first.credits_used) // simulated, 0
const repeat = await simulateEmail(supabase, 'welcome', eventId)
console.log(repeat.id === first.id, repeat.replayed) // true, true
```

Use welcome, verification, reset or order. Keep the same eventId for a retry. Use a fresh UUID for a different event or changed message. The server rejects extra fields, including recipient, subject and HTML. A response includes id, status, replayed, credits_used and email with from, to, subject, html and text. Keep the returned HTML sandboxed. Treat the example links as inert. Do not pass real user records or tokens.

## Lovable template

Use the same Edge Function and follow [the Lovable prompt and manual setup](lovable/LOVABLE.md). The client gets no Cloudy credentials. Only the configured tester can request a preview.

## Troubleshooting

- 400 or 415 — send just template and eventId as JSON.
- 401 or 403 — check the active user session, JWT compatibility, tester ID and exact origin.
- 409 — the existing event ID belongs to different content.
- 429 — stop and wait for the simulation limit to reset.
- 502 or 503 — check website, simulation key, verified sender, Auth and provider availability. No automatic retries.

## Offline verification

Run `sh tests/run.sh` from this folder with Deno 2.5 or later. The tests use a snapshot of Cloudy's simulation handler with an in-memory storage callback and mocked Supabase authentication. Run tests/browser.mjs with Playwright and Chrome against the demo on port 51987. The ZIP includes a prebuilt demo. Tests use synthetic data only.

[Supabase secrets](https://supabase.com/docs/guides/functions/secrets) · [Function authorization](https://supabase.com/docs/guides/functions/auth-headers) · [Lovable Supabase integration](https://docs.lovable.dev/integrations/supabase)

## Related Cloudy.Email projects

[API quickstart](https://app.cloudy.email/docs/) · [Node.js and TypeScript](https://www.npmjs.com/package/@cloudy-email/sdk) · [Python](https://pypi.org/project/cloudy-email/) · [MCP setup](https://app.cloudy.email/mcp/) · [MCP package](https://www.npmjs.com/package/@cloudy-email/mcp) · [Starter projects](https://github.com/marufyusupov/cloudy-email-integrations) · [Developer guides](https://app.cloudy.email/guides/)
