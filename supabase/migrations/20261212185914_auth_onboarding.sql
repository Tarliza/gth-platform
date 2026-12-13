begin;

create or replace function public.provision_my_account(display_name text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;
  insert into public.customer_profiles (user_id, display_name)
  values ((select auth.uid()), nullif(btrim(display_name), ''))
  on conflict (user_id) do nothing;
  insert into public.customer_account_status (user_id) values ((select auth.uid())) on conflict do nothing;
  insert into public.user_preferences (user_id) values ((select auth.uid())) on conflict do nothing;
  insert into gth_private.user_roles (user_id, role_code)
  values ((select auth.uid()), 'customer') on conflict (user_id, role_code) do nothing;
end;
$$;

revoke all on function public.provision_my_account(text) from public, anon;
grant execute on function public.provision_my_account(text) to authenticated;

create or replace function public.current_user_role()
returns text
language sql
security definer
stable
set search_path = ''
as $$
  select ur.role_code
  from gth_private.user_roles ur
  where ur.user_id = (select auth.uid())
  order by case when ur.role_code = 'administrator' then 0 else 1 end
  limit 1
$$;

revoke all on function public.current_user_role() from public, anon;
grant execute on function public.current_user_role() to authenticated;

create or replace function public.is_current_user_administrator()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from gth_private.user_roles
    where user_id = (select auth.uid()) and role_code = 'administrator'
  )
$$;

revoke all on function public.is_current_user_administrator() from public, anon;
grant execute on function public.is_current_user_administrator() to authenticated;

create or replace function gth_private.provision_administrator(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into gth_private.user_roles (user_id, role_code)
  values (target_user_id, 'administrator')
  on conflict (user_id, role_code) do nothing;
  insert into gth_private.audit_events (actor_user_id, subject_user_id, action)
  values (null, target_user_id, 'administrator_provisioned');
end;
$$;

revoke all on function gth_private.provision_administrator(uuid) from public, anon, authenticated;
grant execute on function gth_private.provision_administrator(uuid) to service_role;

commit;
