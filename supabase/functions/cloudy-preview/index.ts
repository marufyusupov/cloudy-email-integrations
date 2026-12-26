import { createPreview } from "./handler.js"

const names = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "CLOUDY_API_KEY",
  "CLOUDY_WEBSITE", "CLOUDY_FROM", "PREVIEW_USER_ID", "APP_ORIGIN"]
const env = Object.fromEntries(names.map(name => [name, Deno.env.get(name)]))
Deno.serve(createPreview(env))
