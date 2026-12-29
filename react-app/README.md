# SSSFN V2 — React migration scaffold

This folder is an isolated React + Vite + TypeScript starting point. The legacy root `index.html` and its assets are intentionally untouched.

## Local development

```bash
cd react-app
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

Vite outputs to `react-app/dist`. For Cloudflare Pages, set the project root directory to `react-app`, build command to `npm run build`, and output directory to `dist`.

## Safety boundary

- No production API calls are enabled.
- Do not add secrets or production credentials to source control.
- Backend authentication and role authorization remain server responsibilities.
- Preserve legacy finance calculations and data semantics during later migration; add regression tests before switching traffic.
- This scaffold does not replace the current production site and has not been deployed.
