# Global Trade Hyperliquid

Digital customer platform frontend for the GTH brokerage, covering onboarding, account access, market discovery, support, and future trading services.

> **Safety Notice**: Manual EFT deposit and withdrawal requests are supported only when the approved Supabase migrations, storage policies, administrator role, and operational controls are deployed. Live order execution still requires a separate broker/execution integration; purchasing market data alone does not enable trading. Identity-document collection and payment gateways remain disabled.

This repository contains the frontend and a local Supabase backend foundation. The app uses fictional data for Demo and market previews, while standard Supabase email/password authentication is available when a valid project configuration is supplied. Administrator access uses password authentication plus server-side administrator-role authorization; MFA is not required. Service routes listed in [docs/API_CONTRACTS.md](docs/API_CONTRACTS.md) are proposals. Demo data is fictional and must never be presented as live account or market information.

The route inventory contains 43 explicit paths plus a wildcard not-found route. Responsive browser results, known limitations, and the backend handover are recorded in [docs/FRONTEND_PROGRESS.md](docs/FRONTEND_PROGRESS.md), [docs/FRONTEND_HANDOVER.md](docs/FRONTEND_HANDOVER.md), and [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Local Development

```bash
npm install
npm run dev
```

Local development server: `http://localhost:5173`

No environment variables are required for a preview deployment. For local UI
development, `.env.example` lists optional public configuration:

- `VITE_COMING_SOON=false` (set `true` to route public marketing pages to `/coming-soon`)

For backend development, configure the Supabase project URL and publishable key in ignored `.env.local`. Run `npm run check:supabase` to verify connectivity. The Supabase SDK requires Node 22 or newer.

Vite environment values are embedded in public client assets and must never be
used for secrets or access control. Financial integrations have no configurable
frontend endpoints and remain disabled.

## Verification Commands

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

## Documentation

- [docs/BACKEND_PROGRESS.md](docs/BACKEND_PROGRESS.md)

- [docs/FRONTEND_PROGRESS.md](docs/FRONTEND_PROGRESS.md)
- [docs/FRONTEND_HANDOVER.md](docs/FRONTEND_HANDOVER.md)
- [docs/API_CONTRACTS.md](docs/API_CONTRACTS.md)
- [docs/ROUTE_INVENTORY.md](docs/ROUTE_INVENTORY.md)
- [docs/TEST_REPORT.md](docs/TEST_REPORT.md)
- [docs/PREVIEW_DEPLOYMENT.md](docs/PREVIEW_DEPLOYMENT.md)

Design exports in `design-reference/` are read-only source material and must not be edited. They remain preserved locally and are excluded from this checkpoint pending confirmation of project ownership and usage rights.
