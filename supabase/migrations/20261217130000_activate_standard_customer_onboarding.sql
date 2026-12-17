begin;

-- Standard customer onboarding no longer waits for manual activation. This
-- does not enable trading, funding, transfers, or any external integration.
alter table public.customer_account_status
  alter column status set default 'active';

-- Existing pending rows were created by the retired approval gate. Promote
-- them so sign-in and portal access do not depend on an administrator action.
update public.customer_account_status
set status = 'active', updated_at = now()
where status = 'pending';

-- Keep the trusted provisioning boundary explicit for newly registered users.
create or replace function public.provision_my_account(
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
  insert into public.customer_account_status (user_id, status)
  values ((select auth.uid()), 'active')
  on conflict (user_id) do nothing;
  insert into public.user_preferences (user_id) values ((select auth.uid())) on conflict do nothing;
  insert into gth_private.user_roles (user_id, role_code)
  values ((select auth.uid()), 'customer') on conflict (user_id, role_code) do nothing;
end;
$$;

revoke all on function public.provision_my_account(text, text, text, text, text) from public, anon;
grant execute on function public.provision_my_account(text, text, text, text, text) to authenticated;

commit;
