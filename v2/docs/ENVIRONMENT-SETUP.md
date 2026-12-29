# SSSFN V2 environment setup

The new application must use dedicated V2 resources. Never paste Production credentials from the legacy system.

## Frontend build variables

Only public Supabase values may use the `VITE_` prefix:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_DEMO_MODE=false`

The Supabase anon key is intended for browser use only when RLS is correctly configured. The service-role key must never use a `VITE_` prefix or enter the browser bundle.

## Cloudflare Pages / Workers secrets (server only)

To be configured only after a dedicated V2 project exists:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET_NAME`
- `RESEND_API_KEY`
- `APP_ORIGIN`

Do not add actual values to GitHub files, issues, pull requests, or chat messages.

## Google OAuth

Use a dedicated OAuth client for V2 and authorize only the intended V2 preview/production origins. Enforce the allowed university domain on the server as well as in the UI. Do not reuse or modify the legacy production OAuth client during development.

## Current status

The health endpoint is a local application-level smoke route only. It does not prove Supabase, R2, Resend, or OAuth connectivity. Integration must be tested after credentials are provisioned.