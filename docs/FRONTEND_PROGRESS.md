# Global Trade Hyperliquid — Frontend Progress Tracker

- **Branch**: `feat/frontend-foundation`
- **Design System**: Obsidian Liquidity (`design-reference/obsidian_liquidity/DESIGN.md`)
- **Last Updated**: 2026-12-05

## Completed Assignments & Corrections

- **GTH-010A / GTH-010B**: Initial audit, TypeScript/Prettier cleanup, and safety baseline.
- **GTH-011 MASTER**: Full route architecture, reusable UI library, auth/system views, and handover docs.
- **GTH-012 (Design Fidelity & Data Integrity Correction)**:
  - Rebuilt `PublicLayout`, `PublicHeader`, `PublicFooter`, `HomePage`, and `InvestPage` to match `gth_unified_homepage_desktop` and `gth_public_investment_page_desktop` (full-bleed alternating Obsidian Liquidity surfaces, Hero Terminal HUD with glowing SVG trajectory, 6 asset class cards, 3-step onboarding, Sandton desk card, inquiry form, risk disclosure).
  - Rebuilt `AuthLayout` to match `gth_customer_login` (radial emerald glow, top access pill, clean glass card, footer disclosure).
  - Rebuilt `CustomerLayout` and `AdminLayout` sidebars and status bars to match `gth_customer_dashboard_overview` and `gth_administrator_overview`.
  - **Removed inappropriate dummy data**:
    - Removed hardcoded fictional quotes/prices/returns from `HomePage` and `InvestPage`.
    - Enforced strict Live vs Demo isolation in customer overview, market discovery, watchlist, and trading screens. Live account and market data show unavailable states rather than demo values.
    - Removed all fictional customer names, fake KYC cases, fake audit logs, demo transactions, and invented broker/payment provider names from `AdminOverviewPage`, `AdminCustomersPage`, `AdminKycPage`, `AdminFinancePage`, `AdminSupportPage`, `AdminSecurityPage`, `AdminBrokersPage`, and `AdminPaymentsPage`.
- **GTH-013A (Critical Responsive Layout Repair)**:
  - **Confirmed root cause**: Tailwind v4 `--spacing-xs` through `--spacing-xl` tokens collided with width utility names. The generated `.max-w-md` and `.max-w-xl` rules referenced `--spacing-md` and `--spacing-xl`, producing maximum widths of 16px and 40px respectively. This collapsed auth panels and constrained public copy despite full-width parent layouts. Removed the conflicting named spacing tokens and migrated their spacing utilities to numerically equivalent Tailwind spacing classes.
  - Set the auth panel to `w-full` with a 440px login cap and a 560px registration cap. Text fields and primary form actions now fill their available form width. Existing page padding is 16px on mobile and 40px on desktop; public content remains capped at 1280px.
  - Reduced homepage congestion: removed the top status strip, redundant preview/status chips and grids, extra hero metrics, and competing hero/section actions; retained an explicit notice that the visual is illustrative and live data/execution are not connected. Increased section and category-card spacing and reduced the inquiry form to email and message.
  - Fixed ESLint warnings by moving `useToast` out of the component-export module and using a stable empty quotes array for the markets memo dependency. No lint rules were suppressed.
  - **Browser measurements (CSS pixels; page/document content width can be 15px narrower than the 360px/768px outer viewport when a vertical scrollbar is present):**
    - Before: homepage `max-w-xl` copy was 40px at all three widths; public container measured 345px / 753px / 1280px at 360px / 768px / 1440px.
    - Before: login and registration panels both measured 50px (computed max-width 16px); their form measured 0px and first input 26px.
    - After: homepage `max-w-xl` copy measures 313px / 576px / 576px; public container measures 345px / 753px / 1280px.
    - After: login panel measures 313px / 440px / 440px, with form controls 263px / 390px / 390px. Registration panel measures 328px / 560px / 560px, with form controls 278px / 510px / 510px. In both routes the fields and primary button fill the form width.
    - Verified `/`, `/login`, and `/register` at 360px, 768px, and 1440px: no horizontal overflow and no browser console errors.
  - **Automated verification**: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` (9 tests), and `npm run build` pass with no errors or warnings.

- **GTH-013B (Dashboard Refinement & Frontend Verification)**:
  - Inspected all 8 customer routes and all 10 administrator routes against the available Stitch references before making dashboard changes. Preserved the approved public design and all original `design-reference/` files.
  - Fixed residual mobile overflow in the Trade and Transfers grid layouts by explicitly defining a single-column mobile grid and allowing its cards/ledger region to shrink. Before: the Trade page document width was 386px at a 360px viewport; Transfers expanded to 511px. After: document width equals the available page width at 360px and 390px, with ledger tables scrolling only inside their own containers.
  - Replaced the customer overview greeting that exposed the development email address with the neutral “Account overview” heading. Connected the demo watchlist controls across Markets and Watchlist within the customer layout, so add/remove actions remain consistent during in-app navigation.
  - Improved support ticket validation, including a visible error for whitespace-only subjects. Demo-only fictional support examples and Demo Management are hidden in Live mode; Live support history now states that the backend service is unavailable. KYC status now reports backend unavailability instead of claiming the customer has not submitted documents.
  - Replaced administrator “no records” claims and zero-connected counts with unavailable/not-connected states. Disabled report export, broker connection tests, and payment sandbox checks until their data sources/adapters exist; renamed setup actions as configuration previews.
  - **Data integrity**: verified Live customer pages do not render demo balances, holdings, quotes, ledger records, watchlist records, or support examples. Administrator screens display no fabricated customer, KYC, transaction, alert, support, audit, broker, or payment-provider records. Demo figures remain explicitly labeled as fictional/simulated.
  - **Browser checks**: customer routes and administrator routes were measured at 360px, 390px, 768px, 1024px, and 1440px. Public homepage, investment discovery, and contact were checked at the same widths. Authentication, verification, recovery, MFA, Coming Soon, maintenance, access-denied, service-error, session, suspension, and not-found screens were checked at 360px and 1440px; login and registration were also measured at all five widths. No page-level horizontal overflow remained; tables use contained horizontal scrolling where needed.
  - **Interactions**: verified market search/categories, demo watchlist add/remove across routes, order preview and disabled-submit safeguard, disabled funding confirmation, support ticket validation/preview, Demo/Live separation, administrator tabs, and disabled financial export/connection-test actions. No real financial or identity service was called.
  - **Screenshots captured**: approved public homepage at 1440px, customer overview at 360px, and administrator overview at 1440px.

- **GTH-014A (Missing Frontend Interfaces)**:
  - Added `/app/history` with separate Transactions & Transfers and Orders tabs, reference/date/asset/amount/status details, search, date range and type filters, transaction/order detail dialogs, and pagination.
  - Added clearly labeled fictional Demo-only transaction and order fixtures. Demo orders explicitly state that they were not routed; Live mode shows an unavailable state and never renders Demo records.
  - Added `/admin/trading-activity` with order monitoring, activity history, order detail, and reporting sections. Search, filters, details, and report generation remain disabled/unavailable until verified backend and broker feeds exist. No operational records are fabricated, and no financial record mutation controls are provided.
  - Updated navigation and reconciled the inventory to 43 explicit paths plus the wildcard route (44 entries).
  - Added focused history-filter tests while preserving the existing safety tests.

- **GTH-015A (Client Preview Deployment Preparation)**:
  - Added a responsive development-preview notice above all routed pages.
  - Removed registration form fields so the preview does not solicit names,
    email addresses, or passwords. Production sign-in remains unavailable.
    Password recovery, verification, MFA, and recovery-code views also no
    longer accept credentials or codes in the production preview.
  - Removed the client-configurable live-trading and API-base-URL flags. Live
    balances and all financial integrations remain unavailable regardless of
    Vite environment values; no broker/payment/API requests are configured.
  - Added Cloudflare Pages `_headers` with no-index and baseline browser
    security headers, plus a deny-all crawler `robots.txt`. Neither is access
    control.
  - Added `docs/PREVIEW_DEPLOYMENT.md` covering Cloudflare Pages settings,
    dashboard Access prerequisites, financial restrictions, deployment checks,
    and rollback. Dashboard showcase routes remain unavailable until a
    separate read-only deployment is protected and independently verified by
    Cloudflare Access.

## Exact Continuation Point

GTH-015A code and documentation are prepared; await project-owner approval before Cloudflare configuration or deployment. Dashboard design showcase access remains disabled until a separate Cloudflare Access-protected deployment is configured and independently verified.

## Known Limitations

- The frontend has no connected backend/API. Authentication, live market data, order execution, deposits, withdrawals, KYC upload/review, support ticketing, notification persistence, audit logging, and broker/payment integrations remain unavailable.
- Development sign-in creates only a fictional `sessionStorage` session and is disabled in production builds. Admin role checks are presentation safeguards, not operational authorization.
- The demo watchlist, customer preferences, support ticket previews, and other preview interactions are local UI state and are not persisted to a server.
- Live customer history and administrator trading activity remain unavailable until trusted account, payment, backend, and broker feeds are implemented. The new administrator reporting surface is a disabled frontend preview only.

- A Cloudflare Pages deployment must remain a development preview: no registration, live trading, deposits/withdrawals, identity-document collection, or operational backend integrations are available. The Cloudflare Access-protected customer/administrator design showcase is intentionally not exposed in this build because hosting-level access protection has not yet been configured or verified.
