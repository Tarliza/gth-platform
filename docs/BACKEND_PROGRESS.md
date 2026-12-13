# GTH-017B Backend Progress

## Repository and deployment

The work is local to `feat/backend-foundation`, based on `19c1621`. The repository already had customer and administrator layouts, a role guard, a development-only session service, separate demo and live account models, fictional fixtures and disabled execution services. `useSession` uses the fictional development session; production rejects that session before reading browser storage. The public `/demo` layout uses component state for fictional orders, transfers and watchlists and never initializes backend Auth. The live account placeholders and financial execution safeguards remain in place.

The GitHub repository reports `main` as its default branch and no GitHub Actions workflows. Supabase has a separate GitHub integration setting. The connected Supabase management account did not expose `gth-platform-dev`, so the integration's automatic database deployment status and remote schema are **unverified**. A repository connection alone does not establish whether **Deploy to production** is enabled. [Supabase GitHub integration](https://supabase.com/docs/guides/deployment/branching/github-integration)

## Client and authentication

The project pins the official `@supabase/supabase-js` SDK to `2.120.0` in the manifest and npm lockfile. The SDK requires Node 22 or later and was verified with Node 24.18.0. [SDK release](https://github.com/supabase/supabase-js/releases/tag/v2.120.0)

Set `VITE_SUPABASE_URL` to the standard HTTPS project origin, or an HTTP loopback origin for local development, and `VITE_SUPABASE_PUBLISHABLE_KEY` to the project's `sb_publishable_` key. The example leaves both blank. Git ignores credential-bearing dotenv files such as `.env.local`. Vite variables are public. Keep secret keys, legacy service-role keys and database passwords in server-only configuration. [Supabase publishable keys](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys)

`getSupabaseClient()` returns a cached, typed client on demand or `null` when configuration is absent or invalid. PKCE, session persistence, token auto-refresh, and URL callback detection are configured. The browser Auth adapter provides registration, customer and administrator sign-in, session restoration, logout, and password recovery. The browser's `Database` type describes the public schema and is maintained alongside the migrations.

`npm run check:supabase` reads `.env.local` and makes a bounded, read-only request to Auth settings. It discards the body and reports only `missing`, `invalid`, `reachable`, `key-rejected` or `unavailable`. This verifies connectivity and project key acceptance, with no database or session operations.

## Schema and access

Supabase Auth owns identities in `auth.users`. The application stores UUID references and minimal profile, preference and event data. There are no application passwords, identity documents, bank details, verification payloads, balances or financial transactions.

- `public.customer_profiles` uses the Auth UUID as its primary key. The owner can read the profile and update only the optional display name.
- `public.customer_account_status` has one row per profile. Its status defaults to `pending` and can be `active`, `suspended` or `closed`. The owner can read it. Trusted operations control status changes. Here, `active` grants no trading or funding permissions.
- `public.user_preferences` has one row per profile. The owner can read it and update only the theme.
- `public.policy_acceptances` references the profile. Each combination of user, policy code and version is unique. Owners can read their history. A future trusted writer must validate the policy version and the user's explicit acceptance before inserting a server-timestamped record.
- `gth_private.application_roles` contains the `customer` and `administrator` role codes. `gth_private.user_roles` links Auth users to those codes with a composite key. A trusted operation provisions or revokes roles. No users, administrators or role assignments are seeded.
- `gth_private.account_security_events` stores typed server-generated security events linked to an Auth identity. `gth_private.audit_events` stores typed privileged actions with optional actor and subject identity references. Both use UUID primary keys, database timestamps and identity/time indexes. The trusted service role can insert and read events, with no update or delete grant. Database owners retain administrative control. Identity deletions clear event references and cascade to profile, role, preference, status and acceptance rows. Review retention obligations before collecting real records.

All eight tables enable RLS and revoke inherited table grants from client roles before granting scoped access. Postgres `anon` has no table grant. Authenticated API access requires an owner UUID match and a non-anonymous Supabase Auth claim. Profile and preference updates check ownership before and after the write. No client role has insert/delete access or permission to modify status, roles, consent history or events. The timestamp trigger uses invoker privileges. [Supabase Data API grant changes](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)

`gth_private` stays outside the exposed API schemas. Trusted server operations can use a separately scoped PostgreSQL connection or an explicitly reviewed server-side interface. Any path using a role with `BYPASSRLS` must enforce authorization before touching records. User-editable metadata grants no authority. A provisioned database role is separate from an authenticated Supabase session, and administrator RPCs enforce the administrator role before privileged actions. Customer profile creation, default account rows, role assignment and audit writes require a reviewed, transactional provisioning path.

## Migration and dashboard

The Supabase CLI 3.5.0-compatible config uses `[local_smtp]` and validates with no warnings. The checked-in project ID is `gth-platform`, the requested dedicated ports are configured, and only `public` is exposed. PostgreSQL, Auth, PostgREST and the API gateway are retained for integration work. Realtime, Storage, image transformation, mail testing, Studio, edge runtime, analytics, vector and pooler are disabled. Signup and anonymous sign-ins remain disabled, and email confirmation is enabled.

Windows reserves the requested API and PostgreSQL ports `56321` and `56322` even though no application listeners were present. Docker therefore cannot publish those two ports. The repository keeps the requested port mapping, while verification used a temporary copy outside the repository with project ID `gth-platform-017c-temp`, API port `56330`, database port `56331`, and shadow port `56332`. This temporary stack uses independent Docker resources and was started without touching UDA environments.

Before approving a hosted migration, inspect the dashboard for the intended project. Confirm the GitHub integration's configured production branch and **Deploy to production** option. Confirm the project in the dashboard and deliberately configure signup, email delivery, redirects, and rate limits before enabling any application Auth flow. Confirm that Data API schema exposure excludes `gth_private`. Review existing migration history and schema for conflicts. After explicit approval, use the documented Supabase CLI link and dry-run workflow, review pending migrations, and apply only the approved migrations. [Managing environments](https://supabase.com/docs/guides/deployment/managing-environments)

## Verification and next assignment

- Typecheck, lint, Vitest, production build and Git whitespace checks passed locally. Prettier passed for the changed files. The repository-wide check flags existing Windows CRLF line endings. Vitest reported 28 passing tests. The new tests exercise configuration, client initialization, connectivity status handling, route rendering, production session denial and public demo isolation.
- The local Auth connectivity check returned `reachable`.
- The migration and SQL security test file passed in isolated embedded PostgreSQL (PGlite) using Supabase-compatible role and Auth claim fixtures, including simulated legacy default grants. The suite checks anonymous denial, cross-customer access, role and status restrictions, trusted event writes and append-only service permissions.
- `supabase db reset --local` applied the migration successfully in the isolated temporary stack.
- `supabase test db --local` passed the committed SQL security suite against the actual local Supabase database.
- The live Auth/PostgREST checks passed with fictional identities. They verified Auth token issuance and server-side identity resolution, disabled public signup, disabled anonymous authentication, anonymous table denial, customer-to-customer isolation, owner-only profile and preference updates, ownership and status restrictions, policy write protection, private-schema API isolation, and audit-event protection. Test identities were deleted after the run.
- Docker confirmed the three UDA environments remained present and running. No hosted project was used, and no hosted migration or configuration change was made.
- The approved GTH-017C rerun repeated the complete flow on a fresh temporary stack. Config validation, migration application, database reset, pgTAP, live Auth/PostgREST checks, fictional-user cleanup, temporary-stack shutdown, and environment-file integrity all passed. The temporary stack used API port `56330`, database port `56331`, and project ID `gth-platform-017c-approved`; no temporary GTH containers remained afterward.

The remaining backend work is verified Supabase Auth, trusted onboarding and session lifecycle, administrator role resolution, hosted integration testing, and production deployment controls. Keep registration and production access disabled until those flows and settings are verified. Financial integrations remain out of scope.

The current implementation provides the browser Auth adapter, session persistence and refresh, customer registration, password recovery request, password update, logout, and trusted role lookup. The onboarding migration adds an authenticated idempotent `provision_my_account` RPC for profile, pending status, preferences and customer role defaults. Administrator provisioning is restricted to the `service_role` through `gth_private.provision_administrator`, while browser callers can only query their resolved role. Administrator login rejects non-provisioned users and the forward migration removes the retired assurance requirement from administrator RPCs. Financial operations remain disabled.
