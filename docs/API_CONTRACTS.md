# Global Trade Hyperliquid — Frontend API Contracts

All frontend service interfaces live in `src/types/services.ts` and domain types in `src/types/domain.ts`. **This document describes proposed backend contracts only: none of the routes below are implemented or called by the current frontend.** Current service adapters use fictional Demo fixtures or return explicit unavailable/disabled results; no real financial or identity requests are sent.

## 1. Authentication & Session (`AuthService`)

- `POST /api/auth/login` — Customer sign-in (`SignInInput` → `Session` + MFA challenge).
- `POST /api/auth/register` — Customer onboarding (email verification trigger).
- `POST /api/auth/mfa/verify` — TOTP / backup recovery code verification.
- `POST /api/admin/auth/login` & `POST /api/admin/auth/mfa` — Separate operator authentication.
- `POST /api/auth/logout` — Revoke server session.

## 2. Market Data (`MarketDataService`)

- `GET /api/markets/quotes?category=&q=` → `MarketQuote[]` (licensed provider feed).
- `GET /api/markets/quotes/:symbol/history?timeframe=` → `PricePoint[]` / OHLC candles.

## 3. Accounts & Portfolio (`AccountService`)

- `GET /api/accounts/snapshot?mode=live|demo` → `AccountSnapshot` (strictly separated ZAR & USD balances).
- `GET /api/portfolio/positions?mode=live|demo` → `PortfolioPosition[]`.
- `GET /api/transactions?mode=live|demo&type=&from=&to=&q=&page=&pageSize=` → paginated `TransactionRecord[]`, strictly scoped to the authenticated account and selected mode.
- `GET /api/orders?mode=live|demo&type=&from=&to=&q=&page=&pageSize=` → paginated order history, strictly scoped to the authenticated account and selected mode.
- `GET /api/orders/:reference?mode=live|demo` → one customer-owned order and its read-only execution details.
- `POST /api/demo/reset` — Reset demo fictional balance.

## 4. Trading (`TradingService`)

- `POST /api/orders/preview` (`OrderDraft`) → fee & margin preview from licensed broker.
- `POST /api/orders` (`OrderDraft`) → broker-routed order submission (disabled in frontend until backend + broker compliance approval).

## 5. Funding & Payment Gateways

- `POST /api/transfers/deposit` & `POST /api/transfers/withdraw` — Payment provider integration (ZAR EFT / USD card).
- `GET /api/admin/payments` & `POST /api/admin/payments/webhooks/test` — Gateway health & webhook monitoring.

## 6. KYC, Admin & Broker Management

- `POST /api/kyc/submissions` — Encrypted identity document upload (disabled in frontend).
- `GET /api/admin/kyc` & `POST /api/admin/kyc/:id/decision` — Compliance approve/reject with logged reason.
- `GET /api/admin/customers` & `PATCH /api/admin/customers/:id/status` — Directory & suspend/reactivate (no balance edits).
- `GET /api/admin/audit-logs` — Immutable read-only audit stream.
- `GET /api/admin/trading-activity/orders?q=&type=&status=&from=&to=&page=&pageSize=` — Read-only customer order monitoring, including broker references and execution status.
- `GET /api/admin/trading-activity/events?q=&from=&to=&page=&pageSize=` — Immutable order and execution activity history.
- `GET /api/admin/trading-activity/reports?from=&to=&format=` — Authorized read-only activity report. Report creation/export remains disabled in the frontend until this data source and its access controls are implemented.
- `GET /api/admin/brokers` & `POST /api/admin/brokers/:id/test` — Client-selected broker adapters.

## 7. Support, Preferences & Platform Content

- `GET /api/support/tickets` & `POST /api/support/tickets` — Customer support history and ticket submission.
- `GET /api/support/messages` & `POST /api/support/messages` — Authenticated support messaging.
- `GET /api/account/notification-preferences` & `PUT /api/account/notification-preferences` — Persist customer communication preferences.
- `GET /api/admin/content` & `PUT /api/admin/content` — Authorized website announcements, categories, and learning content.
- `GET /api/admin/system/health` — Backend, market-data, broker, and payment integration health.

These are proposed shapes, not a finalized API specification. The backend team must define authentication, authorization, validation, audit, rate-limit, privacy, and error semantics before implementation. Customer profile preferences, support, notification persistence, administrator content, and system health are not connected in this frontend.
