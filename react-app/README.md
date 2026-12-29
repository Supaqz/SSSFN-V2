# SSSFN V2 — React + Vite compatibility migration

The React/Vite application is deployed as a same-origin shell around the existing SSSFN runtime while native React modules are migrated and verified one at a time. This avoids replacing working finance, authentication, QR, document, activity, and realtime flows with placeholders.

The root index.html and logo-2.png remain the authoritative legacy source files and are not modified by this migration branch.

## Requirements

- Node.js 22.12+
- npm 10+

## Local development

```bash
cd react-app
npm install
npm run dev
```

The predev script copies the current repository-root index.html and logo-2.png into react-app/public/legacy/. The React shell opens that same-origin runtime in an iframe. Local storage, session storage, browser camera/geolocation permissions, and the existing GAS request flow therefore continue to use the current site's origin.

## Tests and production build

```bash
npm run test:run
npm run build
npm run preview
```

The prebuild script refreshes the compatibility runtime from the repository root before Vite builds. The resulting static site must contain:

- dist/index.html — React entry point
- dist/legacy/index.html — preserved SSSFN application
- dist/legacy/logo-2.png — existing logo asset

The compatibility copy is generated during development/build and is intentionally ignored by Git. Do not edit generated files; update the root legacy source or the preparation script instead.

## Cloudflare Pages

Set the project build settings to:

- Root directory: react-app
- Build command: npm run build
- Build output directory: dist
- Node version: 22.12.0

The Pages origin must be added to the existing Google OAuth client's authorized JavaScript origins before Google Sign-In can work on that new hostname. Do not replace the OAuth client ID, GAS Web App URL, Firebase project, or Pusher public app key with guessed values. Verify Google login, student/admin token restoration, GAS reads/writes, and realtime delivery on the preview hostname before routing users to it.

## Current migration boundary

- The compatibility route preserves the existing legacy implementation and its current backend/API contracts.
- This does not mean the legacy code has already been rewritten as native React. Replace individual iframe-backed screens only after the matching module has characterization tests and backend behavior has been verified.
- The GAS server source is not present in this repository. Server-side changes cannot be safely made from this branch alone.
- No Cloudflare/Vercel deployment, OAuth-console change, production data migration, or Production cutover is performed by these scripts.

## Migration invariants

1. Keep backend authorization authoritative; frontend role checks are navigation/UI only.
2. Preserve the current API actions and token scopes until a verified backend replacement exists.
3. Preserve all existing money calculations and audit history. Student overpayments remain personal deposit (dep) until actually applied to a room-bill payment; never count them as central room funds early or twice.
4. Preserve conflict rejection, idempotency, save-before-signal ordering, and realtime delta behavior.
5. Migrate one module at a time and test both student and administrator roles before changing its route.
