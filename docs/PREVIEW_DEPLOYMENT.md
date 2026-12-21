# GTH Development Preview Deployment

## Status and scope

This repository prepares a **development preview**, not a production financial
service. The site-wide notice identifies the development state. Customer
registration, production authentication, live trading, deposits, withdrawals,
identity-document intake, and operational broker/payment integrations remain
unavailable.

The customer and administrator dashboards are **not exposed as a client
showcase** by this build. Existing `/app/*` and `/admin/*` routes retain their
production-failing authentication guards. Do not bypass these guards or add
public preview routes until a separate read-only showcase is deployed behind
independently verified Cloudflare Access protection.

## Cloudflare Pages settings

Create a Pages project for this repository and use:

- **Production branch:** `feat/frontend-foundation` for the owner-approved
  development preview; change only after approval.
- **Framework preset:** Vite (or None, with the settings below).
- **Root directory:** repository root.
- **Install command:** `npm ci`.
- **Build command:** `npm run build`.
- **Build output directory:** `dist`.
- **Build Node.js version:** Node 22.12 or later (Vite 8 requirement).
- **Environment variables:** none required.

The optional `VITE_APP_NAME` and `VITE_COMING_SOON` values in `.env.example`
are UI configuration only. Vite values are compiled into public browser assets;
never put credentials, API keys, access tokens, or other secrets in `VITE_*`
variables. No frontend API URL or financial-integration toggle is supported.

Cloudflare Pages serves the Vite SPA fallback for deep links when there is no
top-level `404.html`. Do not add a blanket redirect that could rewrite missing
static assets to the HTML shell. Vite copies `public/_headers` and
`public/robots.txt` to `dist`; Pages applies `_headers` at the edge.

## Dashboard design-review access

Dashboard design review remains **disabled** until all of these conditions are
met:

1. Create a separate preview deployment/hostname for the dashboard showcase;
   do not expose the customer or administrator routes on the public website.
2. Before publishing it, configure a Cloudflare Access self-hosted application
   for the entire dedicated hostname. Use an allowlist for the named client
   reviewers and use the access controls approved for that deployment. Do not rely on an
   unlisted URL, frontend password, browser storage, or a Vite environment
   variable.
3. Ensure every alternate hostname/origin for that deployment is also protected
   (including its `pages.dev` hostname), or disable that alternate hostname.
4. Verify from a clean unauthenticated browser that the deployment and deep
   links are denied or sent to the Access login before application content is
   returned. Verify an allowlisted reviewer can reach it and a non-allowlisted
   identity cannot. Review Access logs and test all alternate hostnames.
5. Only after these checks pass, implement/enable a separate read-only design
   showcase. It must use fictional, explicitly labelled demo data or unavailable
   states, have no customer/admin session or operational permissions, and make
   no state-changing or external financial requests.

If existing Cloudflare account features cannot enforce and verify this policy
without additional spend, leave the dashboard showcase unavailable. No-index
headers and `robots.txt` are crawler directives, **not access controls**.

## Financial and customer-data restrictions

- The order preview and submission services return disabled results; no broker,
  payment, or ledger requests are made.
- Deposit and withdrawal screens are informational previews only. No payment
  provider is configured or called.
- Registration fields are not rendered. Production sign-in is unavailable;
  development authentication is disabled in production builds.
- Password recovery/reset and email-related screens do not render credential or
  code entry fields in the production preview.
- KYC document collection is not implemented. Do not request or upload real
  identity documents.
- Live balances, market quotes, transactions, and operational records remain
  unavailable. Fictional fixtures are isolated to clearly labelled Demo UI.
- Client-side role checks are not authorization. Do not connect real users,
  accounts, or financial systems to this static frontend.

## Deployment verification checklist

Before sharing the public preview:

- Confirm the deployment uses the intended reviewed branch and the `dist`
  artifact from `npm run build`.
- Open `/`, `/login`, `/register`, `/app`, and `/admin` directly, then refresh.
  Confirm the site shell loads; protected customer/admin routes do not open a
  dashboard in a production build.
- Confirm `/gth-logo.png`, emitted CSS/JS chunks, and bundled fonts load without
  mixed content or unexpected external requests.
- Confirm the development notice appears on public, authentication, and system
  pages at 360px, 390px, 768px, 1024px, and 1440px with no page-level horizontal
  overflow.
- Confirm registration has no name/email/password inputs, authentication and
  recovery pages have no production credential/code forms, and financial
  actions remain disabled.
- Inspect the browser network panel: no API, broker, payment, KYC upload, or
  credential-submission calls should occur.
- Check the deployed response headers for `X-Robots-Tag`,
  `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and
  `Permissions-Policy`. Public routes such as `/` must not have an
  `X-Robots-Tag: noindex` header; the `/app/*`, `/admin/*`, `/demo/*`, and
  account-flow rules in `public/_headers` remain no-indexed. Verify that
  `robots.txt` permits the public routes and disallows the private/account
  route families.
- Test no-index behavior separately from access control. Do not consider
  crawler directives a privacy boundary.
- If a protected dashboard showcase is later prepared, complete every Access
  verification step in the section above before making it available.

## Rollback

1. Stop sharing the preview URL and pause/roll back the Pages deployment using
   the Cloudflare Pages deployment history.
2. If the custom preview hostname is exposing incorrect content, disable its
   Pages custom-domain binding or DNS route while restoring the last known-good
   deployment.
3. Re-run the deployment verification checklist against the restored version.
4. Keep dashboard Access protections in place during rollback; do not make a
   protected showcase public as a workaround.
5. Record the failed deployment and rollback in the project handover. Do not
   push, merge, or deploy a code rollback without project-owner approval.
