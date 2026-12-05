# Global Trade Hyperliquid

Real-money multi-asset investment and trading platform frontend with a strictly separated optional demo trading environment.

> **Safety Notice**: Live order execution, deposits, withdrawals, broker APIs, payment gateways, and identity-document collection are disabled in this frontend build. Production builds fail closed for development authentication.

This repository currently contains a frontend foundation only. Service routes listed in [docs/API_CONTRACTS.md](docs/API_CONTRACTS.md) are proposals; no backend endpoints are implemented or called. Demo data is fictional and must never be presented as live account or market information.

The route inventory contains 43 explicit paths plus a wildcard not-found route. Responsive browser results, known limitations, and the backend handover are recorded in [docs/FRONTEND_PROGRESS.md](docs/FRONTEND_PROGRESS.md), [docs/FRONTEND_HANDOVER.md](docs/FRONTEND_HANDOVER.md), and [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Local Development

```bash
npm install
npm run dev
```

Local development server: `http://localhost:5173`

No environment variables are required for a preview deployment. For local UI
development only, `.env.example` contains optional non-secret values:

- `VITE_COMING_SOON=false` (set `true` to route public marketing pages to `/coming-soon`)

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

- [docs/FRONTEND_PROGRESS.md](docs/FRONTEND_PROGRESS.md)
- [docs/FRONTEND_HANDOVER.md](docs/FRONTEND_HANDOVER.md)
- [docs/API_CONTRACTS.md](docs/API_CONTRACTS.md)
- [docs/ROUTE_INVENTORY.md](docs/ROUTE_INVENTORY.md)
- [docs/TEST_REPORT.md](docs/TEST_REPORT.md)
- [docs/PREVIEW_DEPLOYMENT.md](docs/PREVIEW_DEPLOYMENT.md)

Design exports in `design-reference/` are read-only source material and must not be edited. They remain preserved locally and are excluded from this checkpoint pending confirmation of project ownership and usage rights.
