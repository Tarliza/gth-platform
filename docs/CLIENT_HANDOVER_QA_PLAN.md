# GTH Client Handover QA Plan

**Purpose:** Hands-on, end-to-end acceptance checklist for client handover.

**Scope:** Public website, authentication, customer workspace, manual EFT funding,
administrator workspace, responsive design, accessibility, security, deployment,
and production-readiness checks.

**Known product boundary:** Market quotes and charts are currently illustrative or
Demo-only until a licensed market-data provider is connected. Do not approve any
live quote, price, candle, portfolio valuation, or trading result as real market
data during this test.

## How to record results

Use one row per test. Result values: PASS, FAIL, BLOCKED, or N/A. For every FAIL
or BLOCKED item record the test ID, environment, role, URL, browser/device,
steps, expected result, actual result, severity, screenshot/video,
console/network evidence, and a reproducible reference.

Severity: P0 = security breach, wrong-user data, unauthorized money movement, or
app cannot load. P1 = core workflow failure, incorrect/lost data, or critical
mobile/browser defect. P2 = significant usability, validation, visual, or
non-core defect. P3 = cosmetic, copy, spacing, or minor polish.

## Release gates

Do not hand over as production-ready until all are true:

- [ ] No open P0/P1 defects.
- [ ] Clean checkout passes: npm ci, npm run typecheck, npm run lint,
      npm run format:check, npm test, and npm run build.
- [ ] Exact hosted Supabase project, migrations, Auth settings, redirects, SMTP,
      rate limits, and RLS policies are verified.
- [ ] Customer A cannot read or change Customer B profile, transfers, ledger,
      or files.
- [ ] Non-administrators cannot call administrator RPCs or view admin data.
- [ ] Manual EFT approval/rejection is tested against the target database,
      including ledger and balance effects.
- [ ] No secret, service-role key, database password, broker credential, or
      payment credential is present in Vite variables or dist.
- [ ] Unfinished workflows are visibly labelled and client-approved as pending:
      at minimum market data, live trading/broker execution, KYC documents,
      live portfolio/order history, payment gateways, notifications, and any
      admin surface without a connected source.
- [ ] Client has signed off remaining limitations and rollback/contact plan.

## Test setup and evidence

Prepare these in the approved staging or production-like environment:

- [ ] Customer A: active, verified email, known test password, no pre-existing funds.
- [ ] Customer B: active, separate identity from Customer A.
- [ ] Suspended customer: valid authentication but suspended account status.
- [ ] Administrator: provisioned through the trusted server-side process.
- [ ] Optional second administrator for privilege and audit checks.
- [ ] Valid PDF/JPG/PNG, unsupported TXT/EXE, file larger than 5 MB, malformed file.
- [ ] Invalid email, short/long password, whitespace text, negative/zero/large
      money values, duplicate references, boundary dates, and long notes.
- [ ] Latest Chrome and Edge; Safari/iOS or Android browser if available.
- [ ] Viewports: 360, 390, 768, 1024, and 1440 px.
- [ ] Screenshots for visual defects and console/network logs for failures.

## A. Automated and build verification

| ID | Test | Expected result | Result / evidence |
| :--- | :--- | :--- | :--- |
| AUTO-01 | Clean install | Dependencies install successfully | |
| AUTO-02 | Typecheck | 0 TypeScript errors | |
| AUTO-03 | Lint | 0 errors and warnings | |
| AUTO-04 | Format check | Passes | |
| AUTO-05 | Unit tests | All tests pass; record exact count | |
| AUTO-06 | Production build | Completes successfully | |
| AUTO-07 | Serve dist | No runtime errors | |
| AUTO-08 | Search built assets | No secrets, passwords, private URLs, or unintended fixtures | |
| AUTO-09 | Inspect headers, robots, SPA fallback, sitemap | Matches approved release decision | |

## B. Public website and navigation

Run each route by direct URL, header/footer navigation, back/forward, and
refresh. Confirm page title, heading, primary action, loading/empty/error state,
and no console errors.

| ID | Route / area | Checks |
| :--- | :--- | :--- |
| PUB-01 | / | Hero, logo, CTAs, disclaimer, asset cards, onboarding, risk disclosure, footer, responsive layout |
| PUB-02 | /invest and /markets | Category links, currency/timeframe controls, asset actions, illustrative/no-live-feed label |
| PUB-03 | /how-it-works | Sections, links, live/demo language, no promise of unavailable features |
| PUB-04 | /learn | Content cards, coming-soon state, navigation |
| PUB-05 | /about | Copy, contact actions, logo, footer, external links |
| PUB-06 | /contact | Required fields, whitespace/min/max validation, loading, success, failure, duplicate-submit prevention |
| PUB-07 | Header/footer | Every link resolves; mobile menu opens/closes and does not trap page |
| PUB-08 | Coming-soon flag | VITE_COMING_SOON true/false matches the release decision |
| PUB-09 | Unknown route | Branded 404 and working return-home action |
| PUB-10 | Deep links | /login, /register, /app, /app/history, /admin, /admin/transfers survive new-tab open and hard refresh |

## C. Authentication, session, and account states

| ID | Test | Expected result |
| :--- | :--- | :--- |
| AUTH-01 | Valid customer login | Hosted Supabase authentication, customer role, intended landing route |
| AUTH-02 | Invalid credentials | Clear error; no session or protected content |
| AUTH-03 | Unverified email | Matches hosted policy and explains verification |
| AUTH-04 | Registration | Required fields, password policy, duplicate email, confirmation, redirect, onboarding |
| AUTH-05 | Password recovery | Request, email, exact redirect, expired/used link, new password, login |
| AUTH-06 | Reset route without recovery session | Safe failure; password unchanged |
| AUTH-07 | Provisioned admin login | Server-side administrator role and /admin access |
| AUTH-08 | Customer at admin login | Denied; no admin data/navigation |
| AUTH-09 | Session refresh | Correctly remains scoped or reaches session-expired |
| AUTH-10 | Logout | Session cleared; back-button cannot reveal protected data |
| AUTH-11 | Suspended account | Suspended state and no customer operations |
| AUTH-12 | Browser storage tampering | Cannot elevate role, change account mode, or access another role |

## D. Customer workspace: route and control sweep

For each route test navigation, refresh, loading/empty/unavailable states, every
visible link/button/tab/dropdown, keyboard focus, and browser console.

| ID | Route | Required checks |
| :--- | :--- | :--- |
| CUST-01 | /app | Mode switch, summary cards, quick actions, market cards, watchlist, trade/transfer/security links, no data mixing |
| CUST-02 | /app/markets | Search, category, currency/timeframe, quote dialog, watchlist, trade-preview link, empty state, disclaimer |
| CUST-03 | /app/trade | Buy/sell, quantity/amount validation, order options, fee preview, review/cancel dialog, disabled submit, no-live message |
| CUST-04 | /app/portfolio | Allocation chart, legend, tooltips, currency, Demo/Live switch, no fabricated Live holdings |
| CUST-05 | /app/watchlist | Add/remove from this page and Markets, duplicate prevention, empty state, reload behavior |
| CUST-06 | /app/transfers | Deposit/withdraw tabs, mode switch, disabled PSP path, callback form, consent, validation, toasts, live ledger state |
| CUST-07 | /app/history | Transactions/Orders tabs, search, type/date filters, pagination, detail dialogs, Escape close, Demo labels, Live state |
| CUST-08 | /app/security | Display-name validation/save, currency, notification toggles, security tab, persisted vs local state |
| CUST-09 | /app/support | Ticket validation, chat, learning state, demo reset preview, Live hiding of Demo content, support details |
| CUST-10 | Global controls | Sidebar, mobile menu, account menu, mode switch, sign out, toasts, dialogs, loading/disabled buttons |

## E. Manual EFT funding and ledger integrity

Run only against an approved test environment with a database snapshot/rollback
plan. The browser must never write balances or ledger rows directly.

| ID | Test | Expected result |
| :--- | :--- | :--- |
| EFT-01 | Migration/object check | manual_eft_transfers and dependencies are applied once; tables, RPCs, private bucket, grants, policies exist |
| EFT-02 | Bank details | Authenticated customer sees approved details; anonymous call fails |
| EFT-03 | Deposit validation | Reject zero/negative amount, invalid/duplicate reference, long note, invalid POP type/size |
| EFT-04 | Valid deposit request | One PENDING request owned by Customer A; no balance credit |
| EFT-05 | POP upload | Valid file under 5 MB uploads to Customer A private path; bad/cross-user paths fail |
| EFT-06 | Customer history | A sees own request; B cannot see request or POP; admin access is authorized |
| EFT-07 | Admin queue | Type/status filters, empty/loading states, and no non-admin leakage |
| EFT-08 | Deposit approval | One status change, exact credit, one deposit ledger entry, reviewer/time |
| EFT-09 | Deposit rejection | Reason required; no credit; records reason; cannot approve later |
| EFT-10 | Withdrawal validation | Reject invalid type, missing fields, non-positive amount, insufficient funds, long note |
| EFT-11 | Withdrawal creation | Atomic reservation, one PENDING request and reservation entry, no double-spend |
| EFT-12 | Withdrawal approval | Exactly once, no funds returned, finalization entry |
| EFT-13 | Withdrawal rejection | Reason required, exact release, release entry, cannot process twice |
| EFT-14 | Admin POP access | Short-lived signed URL; unauthenticated/non-admin/cross-scope denied |
| EFT-15 | Reconciliation | Status, balance, ledger, and audit actor/subject/time reconcile |
| EFT-16 | Failure recovery | Refresh/double-click/network interruption does not duplicate money or requests |

## F. Administrator workspace

| ID | Route / area | Required checks |
| :--- | :--- | :--- |
| ADMIN-01 | /admin | Honest metrics and links; no invented records |
| ADMIN-02 | /admin/customers | Approved RPC list, filters, status, authorization, errors, audit event |
| ADMIN-03 | /admin/finance | Verified reports or honest unavailable state; disabled export cannot be bypassed |
| ADMIN-04 | /admin/trading-activity | Tabs, filters, details, unavailable state, no claim Demo orders reached broker |
| ADMIN-05 | /admin/brokers | Readiness/config preview, disabled tests, no secret input/provider claim |
| ADMIN-06 | /admin/payments | Gateway status, disabled tests, no false success/real payment call |
| ADMIN-07 | /admin/transfers | Queue, filters, POP URL, approve/reject, reason, busy state, reconciliation |
| ADMIN-08 | /admin/content | Persisted backend or clearly local/not connected; no misleading save |
| ADMIN-09 | /admin/support | Verified data or unavailable state; no fake tickets |
| ADMIN-10 | /admin/system | Accurate backend/Auth/market/broker/payment/storage/email status |
| ADMIN-11 | /admin/security | Redirect works; direct URL/history cannot bypass authorization |
| ADMIN-12 | Privilege checks | Customer, anonymous, suspended user cannot access admin pages, RPCs, storage, data |

## G. Security and data isolation

| ID | Test | Expected result |
| :--- | :--- | :--- |
| SEC-01 | Anonymous access | Cannot read app tables, private schema, ledger, transfers, or storage |
| SEC-02 | Cross-customer reads | A cannot query B profile, preferences, status, transfers, ledger, callback, or POP |
| SEC-03 | Cross-customer writes | A cannot update B, insert another user's transfer, or alter status/roles/events |
| SEC-04 | RPC authorization | Wrong role, missing auth, invalid UUID/status, replay all fail safely |
| SEC-05 | Browser bundle | No secrets, private endpoint, privileged token, or SQL password |
| SEC-06 | Input safety | XSS, SQL-like, HTML, Unicode, long/malformed values are escaped/rejected safely |
| SEC-07 | Tokens/cookies | HTTPS, secure session, no tokens in URLs/logs, rotation, logout invalidation |
| SEC-08 | Rate limits | Login, recovery, registration, contact, callback, RPC abuse rate-limited |
| SEC-09 | Audit immutability | Customers cannot alter events; admin actions are append-only |
| SEC-10 | Storage privacy | Private bucket, ownership, expiring signed URLs, no unintended residual access |

## H. Visual, responsive, and accessibility review

At 360/390/768/1024/1440 px, inspect every route and representative
empty/loading/error/success state.

- [ ] No page-level horizontal overflow; table overflow is contained and announced.
- [ ] Header, menu, sidebar, tabs, dialogs, toasts, charts, tables, forms, and buttons fit.
- [ ] No clipped text, overlap, broken icons, missing logos, or unreadable disabled states.
- [ ] Design reference consistency: spacing, type, color, radius, shadows, gradients, states.
- [ ] Primary/destructive/disabled actions are visually distinct and explained.
- [ ] Keyboard pass: tab order, focus, Enter/Space, Escape, dialog focus return, no trap.
- [ ] Screen-reader pass: headings, labels, names, tab state, dialog text, table headers, errors, status announcements.
- [ ] Contrast pass for text, links, focus, chart legend, badges, and disabled controls.
- [ ] 200% zoom and reduced-motion pass; no critical animation dependency.
- [ ] Touch targets work without hover; mobile tables/dialogs are operable.
- [ ] Slow network/offline/reload gives clear loading/retry/error states without unsafe duplication.

## I. Suggested design and product review questions

1. Is Demo vs Live visible before a user can interpret any balance, chart, quote,
   order, or transfer as real?
2. Do disabled features explain why and give a useful next step?
3. Are EFT instructions, reference format, POP requirements, review times, and
   rejection outcomes clear to a first-time customer?
4. Does every success message say what changed, whether money moved, and what next?
5. Are money/account-status admin actions confirmed, audited, and visually distinct?
6. Does any copy promise live, instant, secure, regulated, connected, or ready
   without evidence in the target environment?
7. Is the market-data limitation prominent enough to prevent synthetic/live confusion?
8. Are support contacts approved and consistent across public/customer/error pages?
9. Are mobile tables/charts understandable without whole-page horizontal scrolling?
10. Which controls appear functional but only update local preview state? Label,
    remove, or connect them before handover.

## J. Production deployment smoke test

Run after deployment against the exact approved hostname, not only localhost.

- [ ] HTTPS, canonical hostname, redirects, and security headers are correct.
- [ ] Public pages and approved deep links load after hard refresh.
- [ ] Static assets are served as assets, not rewritten to the HTML shell.
- [ ] Approved public variables are present; no unapproved variables are exposed.
- [ ] Supabase Site URL and redirect allow-list contain production URL only as approved.
- [ ] Registration, verification, recovery, and reset links use the correct hostname.
- [ ] Customer A, Customer B, suspended customer, and admin smoke tests pass.
- [ ] EFT smoke test passes or is explicitly disabled with client-approved wording.
- [ ] Market-data behavior is visibly pending and never presented as live.
- [ ] Console has no errors; failed network calls have intentional UI states.
- [ ] Deployment ID, commit, migrations, environment, tester, timestamp, and evidence are recorded.
- [ ] Rollback to last known-good frontend deployment is tested or confirmed.

## Handover summary template

    Environment / URL:
    Commit / deployment ID:
    Supabase project:
    Test date and timezone:
    Tester(s):
    Browsers / devices:

    Automated checks: PASS / FAIL / BLOCKED
    Public website: PASS / FAIL / BLOCKED
    Authentication: PASS / FAIL / BLOCKED
    Customer workspace: PASS / FAIL / BLOCKED
    Manual EFT: PASS / FAIL / BLOCKED / NOT APPLIED
    Administrator workspace: PASS / FAIL / BLOCKED
    Security and isolation: PASS / FAIL / BLOCKED
    Responsive/design/accessibility: PASS / FAIL / BLOCKED
    Deployment smoke: PASS / FAIL / BLOCKED

    Open P0:
    Open P1:
    Open P2/P3:
    Known accepted limitations:
    Recommended design changes:
    Client decision: APPROVE / APPROVE WITH CONDITIONS / DO NOT APPROVE
    Approver and date:

