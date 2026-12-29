# SSSFN V2 — React + Vite compatibility migration

The React/Vite application is deployed as a same-origin shell around the existing SSSFN runtime while native React modules are migrated and verified one at a time. This preserves the existing finance, authentication, QR, document, activity, and realtime flows instead of replacing them with demo data.

The repository-root index.html and logo-2.png remain the authoritative legacy source files and are not modified by the build scripts.

## Requirements

- Node.js 22.12+
- npm 10+

## Local development

```bash
cd react-app
npm install
npm run dev
```

The predev script copies the repository-root index.html and logo-2.png into react-app/public/legacy/. The plain Vite dev server retains the original GAS API URL, so use only a staging Apps Script deployment and staging data when testing mutations.

For a local test that includes the Cloudflare Pages Function and the same-origin GAS proxy:

```bash
cp .dev.vars.example .dev.vars
# Edit .dev.vars and replace the placeholder with the STAGING Apps Script /exec URL.
npm run dev:pages
```

The local Pages preview listens at http://127.0.0.1:8788. A GET request to /api/sssfn-gas should return 405 (the route is POST-only). Use the browser through that local Pages preview to verify the app; do not use a Production GAS URL for local mutation tests.

The React shell opens the legacy runtime in a same-origin iframe. This retains its local/session storage, Google Identity flow, browser camera/geolocation access, and existing application routes.

## Tests and production build

```bash
npm run test:run
npm run build
npm run preview
```

The prebuild script copies the root HTML and rewrites only its data-api-url attribute to /api/sssfn-gas. It does not change the checked-in root index.html. The Cloudflare Pages Function at functions/api/sssfn-gas.ts forwards the original text/plain JSON request to the GAS endpoint and follows Google's ContentService redirect server-side.

The build verifies that these assets exist and that the browser bundle does not contain a direct script.google.com API URL:

- dist/index.html — React entry point
- dist/_routes.json — Functions execute only for /api/* paths
- dist/legacy/index.html — preserved SSSFN application with same-origin API route
- dist/legacy/logo-2.png — existing logo asset

The compatibility copy is generated during build and intentionally ignored by Git. Do not edit generated files; update the root legacy source or preparation script instead.

## Cloudflare Pages setup

Connect the repository through Cloudflare Pages Git integration and set:

- Root directory: react-app
- Build command: npm run build
- Build output directory: dist
- Production branch during the migration/UAT period: migration/react-vite-scaffold
- Node version: 22.12.0

Under Settings → Variables and Secrets, add SSSFN_GAS_WEB_APP_URL separately for Preview and Production. For initial validation, set the Preview value to a dedicated STAGING Apps Script Web App /exec URL connected to a copy of the data. Do not point Preview at the live Production GAS endpoint. Keep the endpoint server-side; it is not embedded in the built browser HTML.

Before Google Sign-In can work on a new pages.dev or custom hostname, add that hostname to the existing Google OAuth client's authorized JavaScript origins. Keep the existing Google Client ID. Also verify any Firebase authorized domains or sign-in restrictions that apply to the project; do not change the Firebase project or relax security rules to make the preview work.

Cloudflare Pages Functions are routed from the functions directory. The generated _routes.json limits Function invocation to /api/* so the static HTML/assets continue to be served as static content. The same route and environment setup can be exercised locally through Wrangler using the ignored .dev.vars file.

## Current migration boundary

- The current runtime is a compatibility bridge: the legacy app is still rendered inside an iframe. The 18 legacy modules have not yet been rewritten as native React pages.
- The GAS source is present in the user's private working files, but must not be committed raw to this public repository because it contains a hard-coded Facebook Page Access Token and a test helper referencing a real student's name. The backend must be secret-audited and staged separately before any server-side deployment.
- No Cloudflare/Vercel deployment, OAuth-console change, Apps Script deployment, production data migration, or Production cutover is performed by these scripts.
- Cloudflare Preview is not ready for real users until the staging GAS endpoint, Preview OAuth origin, Firebase access, Pusher delivery, and student/admin sessions pass end-to-end tests.

## Migration invariants

1. Keep backend authorization authoritative; frontend role checks are navigation/UI only.
2. Preserve the existing API actions, token scopes, Firebase project, Spreadsheet/Drive IDs, Pusher settings, and Script Properties until verified replacements exist.
3. Preserve all existing money calculations and audit history. Student overpayments remain personal deposit (dep) until actually applied to a room-bill payment; never count them as central room funds early or twice.
4. Keep Classroom Activity Expense separate from the legacy finance ledger. Pending/rejected entries must not change central fund balance; the submitter cannot approve their own entry; reversals require another approver.
5. Preserve conflict rejection, idempotency, save-before-signal ordering, and realtime delta behavior.
6. Migrate one module at a time and test both student and administrator roles before changing its route.
