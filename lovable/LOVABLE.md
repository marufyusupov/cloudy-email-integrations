# Lovable integration

Use a React project already connected to Supabase. Complete the Edge Function setup in README.md first. Place CloudyPreview.jsx, cloudy-preview.css and preview.mjs together in src/components/cloudy/. Keep secrets out of the Lovable chat. Paste the following prompt after the files are available.

> Add a protected /developer/email-preview route in my existing React app. Reuse the existing signed-in Supabase client. Render the default component from src/components/cloudy/CloudyPreview.jsx as <CloudyPreview supabase={supabase} />. Require an active session and keep the route out of public navigation. Use the existing cloudy-preview Edge Function and the adjacent preview.mjs helper. All requests must contain only template and eventId. Keep the four fixed sample emails, HTML/plain text toggle, replay button, and zero-credit result. Leave my authentication flows, database, payment events, notifications and providers unchanged. Never send real emails, add live delivery routes, request API keys, or put secrets into the frontend. No automatic invocation on page load. On failure show the existing error message. Verify a new event and retry the same event without changing its ID.

## Manual alternative

In a signed-in page, import the component and pass the app’s current client. Adjust the paths for your project.

```jsx
import CloudyPreview from './components/cloudy/CloudyPreview.jsx'
import { supabase } from './integrations/supabase/client'

export default function EmailPreviewPage() {
  return <CloudyPreview supabase={supabase} />
}
```

Use the exact preview origin as APP_ORIGIN. A new preview hostname requires updating that single allowed origin. Test the component in a secure context (HTTPS or localhost). Lovable AI edits may use plan credits. The manual route and the included local demo require no Lovable AI use.
