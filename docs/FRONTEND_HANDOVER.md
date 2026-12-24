# Global Trade Hyperliquid — Frontend Handover

- **Branch**: `main`
- **Design System**: Obsidian Liquidity (`design-reference/obsidian_liquidity/DESIGN.md`)
- **Stack**: React 19, TypeScript 5.9, Vite 8, Tailwind CSS 4, React Router 7, Lucide React, Recharts 3, Vitest 5

## Architecture Overview

- **Public Website** (`src/pages/PublicPages.tsx`): Unified homepage (`/`), multi-asset investment discovery (`/invest`, `/markets`), plus `/how-it-works`, `/learn`, `/about`, `/contact`.
- **Authentication & System** (`src/pages/authPages.tsx`, `src/pages/systemPages.tsx`): Customer login, registration, password reset/recovery, separate administrator login, plus Coming Soon (`/coming-soon`), session expired, suspended, access denied, maintenance, 500, and 404 views.
- **Customer Workspace** (`src/pages/customer/`): Account overview, Markets discovery, Trade order review, Portfolio & allocation, manual EFT deposits & withdrawals, transaction/order history, Watchlist, KYC/Profile/Security, Support/Learning/Demo management. Demo history fixtures are fictional and isolated; Live quotes require a market-data integration and live execution requires a separate broker integration.
- **Administrator Workspace** (`src/pages/admin/`): Operations overview, read-only Customer directory, KYC/compliance, Financial operations, read-only trading activity and reporting, Content/category/learning, Support, Security/RBAC/audit, brokerage execution-infrastructure and payment configuration previews, and integration status. Operational records are unavailable; financial exports, execution-infrastructure tests, and payment tests are disabled.
- **Route count**: 43 explicit paths plus one wildcard not-found route (44 route entries total); see `docs/ROUTE_INVENTORY.md`.

## Live vs Demo Separation

- `AccountModeSwitch` in `src/layouts/CustomerLayout.tsx` toggles between `'demo'` and `'live'` contexts.
- `accountService.getSnapshot('live')` does not fabricate balances or trading data; verified live account and broker adapters must provide those records.
- Demo balances, holdings, transactions, quotes, watchlist items, and support examples are rendered only in Demo mode. The demo watchlist is shared across customer routes in local layout state only.

## Client handover checklist

- [ ] After credentials are supplied, smoke-test `/login`, `/app`, and `/admin`.
- [ ] Verify administrator password authentication, server-side role checks, and RLS behavior.
- [ ] Swap the commercial market-data API key in server-side configuration and verify the licensed feed before changing any balance source from `demo`.
- [ ] Obtain KYC and `id_number` sign-off before enabling account operations.
- [ ] Apply and verify the `withdrawal_callback_requests` migration, including owner-only insert/read and admin/service status management.
- [ ] Supply approved support contact values before production handoff.
- [ ] In Supabase Auth → URL Configuration, allow-list `https://www.globaltradehyperliquid.com/auth/reset-password` and the Cloudflare Pages preview/staging URLs used for recovery testing.
- Administrator records are not seeded with fictional live data. Unconnected data sources display unavailable/not-connected states.

## Authentication & Security Safeguards

- `authService` (`src/services/authService.ts`) is development-only and fails closed in production. `backendAuthService` provides the standard Supabase email/password path when valid public project configuration is supplied.
- `tradingService` (`src/services/tradingService.ts`) hard-disables `previewOrder` and `submitOrder`.
- Frontend `RequireRole` (`src/routes/guards.tsx`) is a UI navigation guard only; server-side RBAC and RLS are required for production.
- Administrators have no arbitrary balance, profit, return, or transaction manipulation controls.
- Administrator access uses password authentication and server-side role authorization without MFA. Customer/admin separation, RLS, and role checks must remain in place.
- Password reset/recovery, registration, KYC, support, notification preferences, and administrator role actions remain preview or pending integrations. Supabase Auth credentials are sent only to the configured Supabase project; no financial requests or identity files are transmitted.

## Responsive & Functional Verification

- Existing customer and administrator routes, the public homepage, investment discovery, and contact were checked at 360px, 390px, 768px, 1024px, and 1440px during GTH-013B. The new `/app/history` and `/admin/trading-activity` interfaces and their tabs were checked at 360px, 768px, and 1440px during GTH-014A.
- Authentication and system/error routes were checked at 360px and 1440px; login and registration were measured at all five widths. Tables may scroll within their own containers; page-level horizontal overflow was not observed after the GTH-013B fixes.
- Original Stitch design references remain read-only and were not modified. They are preserved locally but excluded from this checkpoint pending confirmation of project ownership and usage rights; a clone of this commit will not include them. Their illustrative financial/customer data is not treated as live data.

## Backend Handover Requirements

Implement and verify server-side authentication/authorization, customer/account data, licensed market feeds, broker execution, payment settlement, encrypted KYC storage/review, support ticketing, notification persistence, immutable audit logs, administrator roles, read-only trading activity/history, and operational reporting before enabling corresponding frontend workflows. The customer history and administrator trading activity routes exist as frontend interfaces only; API paths in `docs/API_CONTRACTS.md` are proposed only and none are implemented or called by this frontend.

## Environment & Commands

No environment variables are required for deployment. `VITE_COMING_SOON` is an optional UI-only setting; frontend environment variables are public and are not suitable for secrets or access control. See `docs/PREVIEW_DEPLOYMENT.md` for Cloudflare Pages setup and dashboard preview restrictions.

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```
