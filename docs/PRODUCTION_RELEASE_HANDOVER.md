# GTH production release handover

This document is the release checklist for the existing GTH platform. It does
not authorize a deployment, hosted migration, or hosted Supabase setting
change. Those actions require an approved operator.

## Current release boundary

The customer and administrator authentication, account-management, RLS,
authorization, audit foundations, and manual EFT ledger workflow are present in
the current source. `/demo` remains fictional and isolated. Live trading still
requires a broker/execution integration and compliance approval; a market-data
API provides quotes but does not execute orders. Payment gateways and KYC
uploads remain disabled.

## Migration order and dependencies

Apply migrations exactly by filename order, once, using the hosted project's
normal migration mechanism:

1. `20261209165646_backend_foundation.sql` creates `gth_private`, the public
   customer tables, private roles/security/audit tables, RLS policies, grants,
   and protection triggers.
2. `20261212185914_auth_onboarding.sql` depends on those schemas and tables. It
   adds customer self-provisioning, role lookup, administrator checks, and the
   service-role-only administrator provisioning function.
3. `20261212193000_admin_operations.sql` depends on both earlier migrations. It
   adds administrator RPCs for customer listing, account-status
   changes, and audit-event viewing. Status changes write an audit event.
4. `20261213100000_remove_admin_aal2_requirement.sql` removes the retired MFA
   assurance requirement while retaining administrator-role checks.
5. `20261217120000_registration_profile_fields.sql` adds customer profile
   fields and updates self-provisioning.
6. `20261217130000_activate_standard_customer_onboarding.sql` activates
   standard onboarding and promotes retired pending accounts.
7. `20261218100000_withdrawal_callback_requests.sql` adds owner/admin callback
   requests.
8. `20261218110000_support_tickets.sql` adds public enquiries and admin support
   management.
9. `20261218120000_harden_support_ticket_public_insert.sql` restricts public
   inserts to enquiry fields.
10. `20261221120000_manual_eft_transfers.sql` adds manual EFT requests, POP
    storage, and ledger-backed approval RPCs.
11. `20261221150000_remove_pending_account_status.sql` removes the retired
    pending account state.
12. `20261222100000_preferred_currency.sql` adds currency preference and
    support-ticket channel fields.
13. `20261222110000_harden_eft_request_validation.sql` requires proof of
    payment for deposit requests.
14. `20261222120000_harden_admin_customer_directory.sql` hardens customer
    directory labels.
15. `20261224100000_admin_finance_balances.sql` adds the administrator-only
    read-only customer balance directory used by Finance.

Do not cherry-pick or run the third migration before the first two. Do not edit
an applied migration; create a new forward migration for any future correction.
Before applying, verify the hosted migration history contains no conflicting
filenames and take the provider-supported database backup/snapshot. The local
CLI configuration is for isolated development ports and is not a production
connection profile.

## Environment and secret handling

Cloudflare Pages may receive only these public build variables:

- `VITE_APP_NAME` (optional UI label)
- `VITE_COMING_SOON` (optional UI flag)
- `VITE_SUPABASE_URL` (hosted project URL)
- `VITE_SUPABASE_PUBLISHABLE_KEY` (publishable browser key only)

Never put a `service_role` key, database password, JWT signing secret, SMTP
credential, broker/payment credential, or access token in a `VITE_*` variable,
the repository, or a browser bundle. Keep `.env.local` unchanged and use the
Cloudflare Pages encrypted environment-variable store. Rotate any secret that
has appeared in logs, chat, screenshots, or client-side code.

## Cloudflare Pages release settings

Create/use the approved Pages project with repository root as the root:

- install command: `npm ci`
- build command: `npm run build`
- output directory: `dist`
- Node.js: 22.12 or later (Vite 8)
- production branch: the explicitly approved release branch

There is no Wrangler deployment file in this repository; Pages dashboard
settings are therefore part of the release record. Preserve the SPA fallback,
`public/_headers`, and `public/robots.txt`. Verify deep links (`/login`,
`/register`, `/app`, `/admin`) after deployment and confirm static assets are
not rewritten to the HTML shell.

## Supabase production Auth settings

In the hosted Supabase dashboard, an operator must verify (without changing
settings during this handover) the production Site URL and exact additional
redirect URLs for the approved HTTPS hostname. Remove localhost and temporary
preview URLs before release. Confirm email confirmation, refresh-token
rotation, password policy, rate limits, and SMTP delivery are production-ready.

Because the application exposes registration and recovery flows, hosted
`enable_signup` must be deliberately enabled or the product must be released
with registration disabled and an approved invitation process. Anonymous sign-in
must remain disabled. Administrator access uses password authentication plus
server-side role authorization; MFA is not required. Test redirect allow-list
behavior from a clean browser; do not use wildcard redirect URLs.

## First administrator provisioning (operator-only)

1. In a trusted server-side environment, create the first user with the
   Supabase Auth Admin API using the service-role key, requiring a verified
   email and a temporary password. Never run this from the browser or Pages
   build and never print the key.
2. Record the returned user UUID in the change record, not the credential.
3. In the hosted Supabase SQL editor or a protected server-side database
   session, execute exactly:

   ```sql
   select gth_private.provision_administrator('USER_UUID'::uuid);
   ```

   This function is not granted to `anon` or `authenticated`; it is intended
   for trusted service-role/operator execution and writes the provisioning
   audit event.

4. Sign in at the approved admin URL and confirm the provisioned administrator
   can use `/admin` with the standard authenticated session.
5. Remove the temporary password through the normal password-change flow and
   store recovery material in the organization's approved secret manager.

## Deployment sequence

1. Obtain explicit approval for the target branch, Pages project, hostname,
   hosted Supabase project, and maintenance window.
2. Review the clean build artifact and run `npm ci`, `npm run typecheck`,
   `npm run lint`, `npm test`, and `npm run build` in CI.
3. Configure encrypted Pages variables and verify no secret is present in the
   generated `dist` assets.
4. Snapshot the hosted database and verify migration history.
5. Compare the hosted migration history with the repository and apply only
   pending migrations in filename order using the approved Supabase workflow.
   If schema objects exist without matching migration records, stop and
   reconcile the history before pushing. Do not use `db reset` against
   production.
6. Verify hosted Auth URLs/settings, SMTP, signup policy, and administrator
   administrator role policy.
7. Deploy Pages and verify public routes, auth redirects, customer isolation,
   administrator access, status changes, audit visibility, and `/demo` isolation.
8. Record deployment IDs, migration versions, test evidence, and operator
   approvals. Do not enable financial integrations.

## Rollback considerations

For a frontend-only fault, roll back the Pages deployment to the last known-good
deployment and invalidate any exposed build secrets. Do not roll back database
migrations by deleting history. For a migration fault, stop the release, retain
the snapshot, inspect the failing migration and issue a reviewed forward-fix
migration or restore the snapshot under the database owner's incident plan.
Re-test Auth redirects, RLS, administrator access, audit logging, and `/demo` after any
rollback. Disable the affected hostname if unauthorized content is exposed.

## Operator approvals still required

- Hosted Supabase project and production URLs/redirect allow-list.
- Hosted Auth signup, email confirmation, SMTP, password, and rate-limit
  settings.
- Hosted migration execution and backup/restore plan.
- Cloudflare Pages project, production branch, encrypted variables, hostname,
  and rollback authority.
- Creation and role provisioning of the first administrator.
- Security/compliance approval before any future broker, payment, KYC, or
  real-money operation is enabled.
