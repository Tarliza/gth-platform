# Global Trade Hyperliquid — Frontend Handover

- **Branch**: `main`
- **Design System**: Obsidian Liquidity (`design-reference/obsidian_liquidity/DESIGN.md`)
- **Stack**: React 19, TypeScript 5.9, Vite 8, Tailwind CSS 4, React Router 7, Lucide React, Recharts 3, Vitest 5

## Architecture Overview

- **Public Website** (`src/pages/PublicPages.tsx`): Unified homepage (`/`), multi-asset investment discovery (`/invest`, `/markets`), plus `/how-it-works`, `/learn`, `/about`, `/contact`.
- **Authentication & System** (`src/pages/authPages.tsx`, `src/pages/systemPages.tsx`): Customer login, registration, password reset/recovery, separate administrator login, plus Coming Soon (`/coming-soon`), session expired, suspended, access denied, maintenance, 500, and 404 views.
- **Customer Workspace** (`src/pages/customer/`): Account overview, Markets discovery, Trade order review, Portfolio & allocation, manual EFT deposits & withdrawals, transaction/order history, Watchlist, KYC/Profile/Security, Support/Learning/Demo management. Live cash balance and posted ledger activity come from Supabase; live FX conversion, holdings, quotes, and order execution require their respective licensed providers.
- **Administrator Workspace** (`src/pages/admin/`): Operations overview, read-only Customer directory and Finance balances, EFT approvals, support, and Activity & Reports. The activity page shows real EFT request history and request totals, explicitly separate from broker trading activity. Broker orders/executions, KYC review, role invitations, and some audit/reporting controls remain unavailable or preview-only.
- **Route count**: 43 explicit paths plus one wildcard not-found route (44 route entries total); see `docs/ROUTE_INVENTORY.md`.

## Live vs Demo Separation

- `AccountModeSwitch` in `src/layouts/CustomerLayout.tsx` toggles between `'demo'` and `'live'` contexts.
- The Live overview reads available ZAR cash through `get_my_available_balance` and the signed-in user's ledger under row-level security. Customer history reads that ledger and the user's transfer requests. USD conversion and holdings remain unavailable until trusted FX and broker sources are connected.
- Demo balances, holdings, transactions, quotes, watchlist items, and support examples are rendered only in Demo mode. The demo watchlist is shared across customer routes in local layout state only.

## Client handover checklist

- [ ] In a non-production environment, smoke-test signup, login, password recovery, `/app`, and `/admin`; do not create test signup or EFT records in production.
- [ ] Verify administrator password authentication, server-side role checks, and RLS behavior.
- [ ] Configure the licensed market-data/FX service for quotes and conversions. This does not enable broker order execution.
- [ ] Select and test a broker execution provider in its sandbox before enabling order submission or trading reports.
- [ ] Verify approved manual EFT entries update the customer cash balance and ledger in a non-production environment.
- [ ] Obtain KYC and `id_number` sign-off; current onboarding activates customer accounts without in-app identity-document review.
- [ ] Apply and verify the `withdrawal_callback_requests` migration, including owner-only insert/read and admin/service status management.
- [ ] Supply approved support contact values before production handoff.
- [ ] In Supabase Auth → URL Configuration, allow-list `https://www.globaltradehyperliquid.com/auth/reset-password` and the Cloudflare Pages preview/staging URLs used for recovery testing.
- Administrator records are not seeded with fictional live data. Unconnected data sources display unavailable/not-connected states.

## Authentication & Security Safeguards

- `authService` (`src/services/authService.ts`) is development-only and fails closed in production. `backendAuthService` provides the standard Supabase email/password path when valid public project configuration is supplied.
- `tradingService` (`src/services/tradingService.ts`) hard-disables live order submission until a broker execution provider is configured and verified. Only the public Demo route records local simulated previews.
- Frontend `RequireRole` (`src/routes/guards.tsx`) is a UI navigation guard only; server-side RBAC and RLS are required for production.
- Administrators have no arbitrary balance, profit, return, or transaction manipulation controls.
- Administrator access uses password authentication and server-side role authorization without MFA. Customer/admin separation, RLS, and role checks must remain in place.
- Supabase-backed registration, password recovery, customer support, manual EFT requests, and administrator support/transfer views are implemented, but signup and EFT have not been end-to-end tested against a staging project. KYC document collection/review, notification persistence, and administrator role invitations remain unavailable. Supabase Auth credentials are sent only to the configured Supabase project.

## Responsive & Functional Verification

- Existing customer and administrator routes, the public homepage, investment discovery, and contact were checked at 360px, 390px, 768px, 1024px, and 1440px during GTH-013B. The `/app/history` and `/admin/trading-activity` interfaces and their tabs were checked at 360px, 768px, and 1440px; the live history and EFT reporting now use Supabase-backed data.
- Authentication and system/error routes were checked at 360px and 1440px; login and registration were measured at all five widths. Tables may scroll within their own containers; page-level horizontal overflow was not observed after the GTH-013B fixes.
- Original Stitch design references remain read-only and were not modified. They are preserved locally but excluded from this checkpoint pending confirmation of project ownership and usage rights; a clone of this commit will not include them. Their illustrative financial/customer data is not treated as live data.

## Backend Handover Requirements

Broker execution, broker order history, holdings, licensed market/FX feeds, payment settlement, encrypted KYC document review, notification persistence, immutable audit coverage, and administrator role invitations remain to be implemented and verified before enabling those workflows. Customer cash balance/history use existing Supabase RPCs and row-level security; administrator funding history/reporting uses the admin transfer-request RPC and reports request amounts only, not trades or bank settlement. Signup and EFT still require a non-production end-to-end test. API paths in `docs/API_CONTRACTS.md` remain proposals unless explicitly implemented above.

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
