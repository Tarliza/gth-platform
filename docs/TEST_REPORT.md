# Global Trade Hyperliquid — Test & Verification Report

## GTH-014A Automated Checks

| Check            | Command                | Result                             |
| :--------------- | :--------------------- | :--------------------------------- |
| TypeScript       | `npm run typecheck`    | Passed (0 errors)                  |
| ESLint           | `npm run lint`         | Passed (0 errors, 0 warnings)      |
| Prettier         | `npm run format:check` | Passed                             |
| Unit Tests       | `npm test`             | Passed (2 files, 11/11 tests)      |
| Production Build | `npm run build`        | Passed (2,867 modules transformed) |

## Browser and Responsive Verification

Browser checks were performed against the running frontend at these viewport widths:

- Customer and administrator routes: 360px, 390px, 768px, 1024px, and 1440px.
- Public homepage, investment discovery, and contact: 360px, 390px, 768px, 1024px, and 1440px.
- Login and registration: all five widths above.
- Password recovery, email verification, 2FA, administrator login, system, access-denied, and error interfaces: 360px and 1440px.
- Production build preview: `/login` was opened after `npm run build`; it displayed the production fail-closed state and no development sign-in form.

Measured layout outcomes:

- Before correction at 360px, the customer overview heading measured 358px and increased document width to 374px; Trade reached 386px and Transfers 511px against a 345px document client width.
- After correction, the overview document width was 345px with no horizontal overflow. Trade and Transfers fit the available document width at 360px and 390px. Transfer tables scroll within their own 311px-wide container.
- At 360px, the order-review dialog measured 313px wide, positioned from x=16px to x=329px, without page overflow.
- Customer and administrator layouts were checked for container sizing, mobile navigation, card spacing, sidebar behavior, tables, dialogs, and chart responsiveness. Table overflow remains contained inside the table wrapper.

### GTH-014A Interfaces

- `/app/history` and `/admin/trading-activity` were checked at 360px, 768px, and 1440px.
- Neither page had document-level horizontal overflow. At 360px, the customer table wrapper measured about 313px; the administrator table intentionally scrolls inside its own approximately 313px wrapper for its 384px content. At 768px and 1440px, the table content remained within the page or its table wrapper.
- Customer verification covered Demo/Live separation, transaction and order tabs, search by reference, date-range and type filtering, pagination, and both transaction and order detail dialogs. Live mode showed an unavailable state without Demo references.
- Administrator verification covered order monitoring, activity history, reporting, disabled search/date/type filters, disabled report generation, and unavailable order details. No customer/order/execution fixtures or financial mutation controls were present.
- Focused unit tests verify transaction and order search/type/date filtering and ensure Demo fixture records are marked fictional and orders are explicitly not broker-routed.

## Functional and Data-Integrity Checks

- Demo watchlist add/remove actions persisted across Markets and Watchlist navigation. The list is local state and resets on a full page reload.
- Live screens do not reuse Demo balances, watchlist entries, sample support tickets, or ledger data. Unsupported live data is presented as unavailable or pending integration.
- Support subject validation displays an error for whitespace-only or too-short entries; valid ticket examples remain explicitly Demo-only/local.
- Demo Management and sample tickets are unavailable in Live mode.
- Administrator report export, broker connection tests, and payment sandbox checks are disabled until integrations exist. Notifications are labeled local previews.
- No live financial services, backend APIs, or identity-document collection were connected.
- Keyboard focus-visible styling and mobile dialog placement were checked. Tested core theme-token text/status/surface contrast ratios ranged from 4.58:1 to 14.95:1; this is not a full component-by-component accessibility audit.

## Screenshots and Limitations

Representative browser screenshots were captured for the public homepage at 1440px, customer overview at 360px, and administrator overview at 1440px. The screenshots were not saved as workspace files.

An outdated HMR module briefly raised `ReferenceError: watchlist is not defined` during an interaction check. A full reload followed by repeated add/remove checks passed without page errors.

No new screenshots were captured for GTH-014A. The browser walkthrough covered the routes and interactions listed above, not every possible control state on every route. No external financial integrations or backend workflows are implemented or verified.
