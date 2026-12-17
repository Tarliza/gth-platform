begin;

-- Registration stores onboarding details on the existing customer profile.
-- These are profile fields only: no identity files, verification queue, or
-- financial-operation hold is introduced by this migration.
alter table public.customer_profiles
  add column if not exists full_name text,
  add column if not exists id_number text,
  add column if not exists country text,
  add column if not exists cellphone_number text;

alter table public.customer_profiles
  drop constraint if exists customer_profiles_full_name_check,
  add constraint customer_profiles_full_name_check
    check (full_name is null or char_length(btrim(full_name)) between 2 and 120),
  drop constraint if exists customer_profiles_id_number_check,
  add constraint customer_profiles_id_number_check
    check (id_number is null or char_length(btrim(id_number)) between 3 and 40),
  drop constraint if exists customer_profiles_country_check,
  add constraint customer_profiles_country_check
    check (country is null or char_length(btrim(country)) between 2 and 80),
  drop constraint if exists customer_profiles_cellphone_check,
  add constraint customer_profiles_cellphone_check
    check (cellphone_number is null or cellphone_number ~ '^[+0-9][0-9 .()\-]{6,19}$');

drop function if exists public.provision_my_account(text);

create function public.provision_my_account(
  display_name text default null,
  full_name text default null,
  id_number text default null,
  country text default null,
  cellphone_number text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;
  insert into public.customer_profiles (
    user_id, display_name, full_name, id_number, country, cellphone_number
  )
  values (
    (select auth.uid()),
    nullif(btrim(display_name), ''),
    nullif(btrim(full_name), ''),
    nullif(btrim(id_number), ''),
    nullif(btrim(country), ''),
    nullif(btrim(cellphone_number), '')
  )
  on conflict (user_id) do update set
    display_name = coalesce(public.customer_profiles.display_name, excluded.display_name),
    full_name = coalesce(public.customer_profiles.full_name, excluded.full_name),
    id_number = coalesce(public.customer_profiles.id_number, excluded.id_number),
    country = coalesce(public.customer_profiles.country, excluded.country),
    cellphone_number = coalesce(public.customer_profiles.cellphone_number, excluded.cellphone_number);
  insert into public.customer_account_status (user_id) values ((select auth.uid())) on conflict do nothing;
  insert into public.user_preferences (user_id) values ((select auth.uid())) on conflict do nothing;
  insert into gth_private.user_roles (user_id, role_code)
  values ((select auth.uid()), 'customer') on conflict (user_id, role_code) do nothing;
end;
$$;

revoke all on function public.provision_my_account(text, text, text, text, text) from public, anon;
grant execute on function public.provision_my_account(text, text, text, text, text) to authenticated;

commit;
