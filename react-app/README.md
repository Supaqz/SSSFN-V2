# SSSFN V2 — React migration scaffold

This is an isolated React + Vite + TypeScript application. The legacy root `index.html` and `logo-2.png` remain untouched.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+

## Local development

```bash
cd react-app
npm install
npm run dev
```

## Tests and build

```bash
npm run test:run
npm run build
npm run preview
```

The build output is `react-app/dist`. For Cloudflare Pages, set:

- Root directory: `react-app`
- Build command: `npm run build`
- Build output directory: `dist`

## Current safety boundary

- No production API requests or authentication flows are enabled.
- No Firebase, Google Identity, GAS, or Pusher credentials are included.
- The Auth and Role contexts are placeholders only; backend authorization remains authoritative.
- The existing root-level production entry is not modified by this scaffold.
- No deployment or production data migration is performed.

## Migration rules

1. Preserve the legacy API contract until each endpoint has a verified replacement.
2. Port finance calculations with characterization/regression tests before switching any user traffic.
3. Keep student overpayments in personal deposit (`dep`) until actually applied to a room-bill payment; do not count them as central room funds early or twice.
4. Keep audit, idempotency, conflict rejection, and backend authorization requirements.
5. Add a module-level migration note and tests before replacing any legacy screen.
