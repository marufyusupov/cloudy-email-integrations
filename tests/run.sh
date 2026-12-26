#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
deno check supabase/functions/cloudy-preview/index.ts
deno test --no-prompt tests/preview.test.js
