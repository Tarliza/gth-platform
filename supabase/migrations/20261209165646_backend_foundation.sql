begin;

create schema gth_private;
revoke all on schema gth_private from public, anon, authenticated, service_role;
grant usage on schema gth_private to service_role;

create table public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(btrim(display_name)) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customer_account_status (
  user_id uuid primary key references public.customer_profiles(user_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'active', 'suspended', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references public.customer_profiles(user_id) on delete cascade,
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.policy_acceptances (
  user_id uuid not null references public.customer_profiles(user_id) on delete cascade,
  policy_code text not null check (policy_code ~ '^[a-z][a-z0-9_]{0,63}$'),
  policy_version text not null check (char_length(btrim(policy_version)) between 1 and 64),
  accepted_at timestamptz not null default now(),
  primary key (user_id, policy_code, policy_version)
);

create table gth_private.application_roles (
  code text primary key check (code in ('customer', 'administrator')),
  created_at timestamptz not null default now()
);

insert into gth_private.application_roles (code) values ('customer'), ('administrator');

create table gth_private.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role_code text not null references gth_private.application_roles(code),
  assigned_at timestamptz not null default now(),
  primary key (user_id, role_code)
);

create index user_roles_role_code_idx on gth_private.user_roles (role_code);

-- Retain event history while clearing deleted identity references.
create table gth_private.account_security_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null check (event_type ~ '^[a-z][a-z0-9_]{0,63}$'),
  occurred_at timestamptz not null default now()
);

create index account_security_events_user_time_idx
  on gth_private.account_security_events (user_id, occurred_at desc);

create table gth_private.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  subject_user_id uuid references auth.users(id) on delete set null,
  action text not null check (action ~ '^[a-z][a-z0-9_]{0,63}$'),
  occurred_at timestamptz not null default now()
);

create index audit_events_actor_time_idx on gth_private.audit_events (actor_user_id, occurred_at desc);
create index audit_events_subject_time_idx on gth_private.audit_events (subject_user_id, occurred_at desc);

alter table public.customer_profiles enable row level security;
revoke all on table public.customer_profiles from public, anon, authenticated, service_role;

alter table public.customer_account_status enable row level security;
revoke all on table public.customer_account_status from public, anon, authenticated, service_role;

alter table public.user_preferences enable row level security;
revoke all on table public.user_preferences from public, anon, authenticated, service_role;

alter table public.policy_acceptances enable row level security;
revoke all on table public.policy_acceptances from public, anon, authenticated, service_role;

alter table gth_private.application_roles enable row level security;
revoke all on table gth_private.application_roles from public, anon, authenticated, service_role;

alter table gth_private.user_roles enable row level security;
revoke all on table gth_private.user_roles from public, anon, authenticated, service_role;

alter table gth_private.account_security_events enable row level security;
revoke all on table gth_private.account_security_events from public, anon, authenticated, service_role;

alter table gth_private.audit_events enable row level security;
revoke all on table gth_private.audit_events from public, anon, authenticated, service_role;

grant select on public.customer_profiles to authenticated;
create policy customer_profiles_read_own on public.customer_profiles
  for select to authenticated
  using (user_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') = 'false');

grant select on public.customer_account_status to authenticated;
create policy customer_account_status_read_own on public.customer_account_status
  for select to authenticated
  using (user_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') = 'false');

grant select on public.user_preferences to authenticated;
create policy user_preferences_read_own on public.user_preferences
  for select to authenticated
  using (user_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') = 'false');

grant select on public.policy_acceptances to authenticated;
create policy policy_acceptances_read_own on public.policy_acceptances
  for select to authenticated
  using (user_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') = 'false');

grant update (display_name) on public.customer_profiles to authenticated;
grant update (theme) on public.user_preferences to authenticated;

create policy customer_profiles_update_own on public.customer_profiles
  for update to authenticated
  using (user_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') = 'false')
  with check (user_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') = 'false');

create policy user_preferences_update_own on public.user_preferences
  for update to authenticated
  using (user_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') = 'false')
  with check (user_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') = 'false');

grant select, insert on public.customer_profiles, public.customer_account_status,
  public.user_preferences, public.policy_acceptances to service_role;
grant update (status) on public.customer_account_status to service_role;
grant select on gth_private.application_roles to service_role;
grant select, insert, delete on gth_private.user_roles to service_role;
grant select, insert on gth_private.account_security_events, gth_private.audit_events to service_role;

create function gth_private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function gth_private.set_updated_at() from public, anon, authenticated, service_role;

create trigger set_updated_at
  before update on public.customer_profiles
  for each row execute function gth_private.set_updated_at();

create trigger set_updated_at
  before update on public.customer_account_status
  for each row execute function gth_private.set_updated_at();

create trigger set_updated_at
  before update on public.user_preferences
  for each row execute function gth_private.set_updated_at();

commit;
