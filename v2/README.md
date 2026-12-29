# SSSFN V2 — Independent System

This directory is the new, independent React application. It is developed from the repository's `main` branch baseline, without loading the legacy SSSFN runtime.

## Local development

```bash
cd v2
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Current boundary

- This first foundation commit is a safe, responsive UI preview with clearly labeled demo data.
- It does not connect to Supabase, R2, Resend, Google OAuth, or any production endpoint.
- The legacy root `index.html` remains untouched.
- Backend schemas, RLS policies, API handlers, auth, and module workflows will be implemented and tested in subsequent commits.
- Do not deploy this preview as a production system or enter real student/financial data.

See `../docs/SSSFN-V2-TECHNICAL-SPEC.md` for the system requirements.