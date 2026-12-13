create or replace function public.admin_list_customers()
returns table (
  user_id uuid,
  display_name text,
  status text,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public, gth_private
as $$
begin
  if not public.is_current_user_administrator()
     or coalesce(auth.jwt() ->> 'aal', 'aal1') <> 'aal2' then
    raise exception 'administrator authorization required' using errcode = '42501';
  end if;
  return query
    select p.user_id, p.display_name, s.status::text, p.created_at, p.updated_at
    from public.customer_profiles p
    join public.customer_account_status s on s.user_id = p.user_id
    order by p.created_at desc;
end;
$$;

create or replace function public.admin_set_account_status(target_user_id uuid, next_status text)
returns public.customer_account_status
language plpgsql
security definer
set search_path = public, gth_private
as $$
declare result public.customer_account_status;
begin
  if not public.is_current_user_administrator()
     or coalesce(auth.jwt() ->> 'aal', 'aal1') <> 'aal2' then
    raise exception 'administrator authorization required' using errcode = '42501';
  end if;
  if next_status not in ('pending', 'active', 'suspended', 'closed') then
    raise exception 'invalid account status' using errcode = '22023';
  end if;
  update public.customer_account_status
    set status = next_status::text, updated_at = now()
    where user_id = target_user_id
    returning * into result;
  if result.user_id is null then
    raise exception 'customer account not found' using errcode = 'P0002';
  end if;
  insert into gth_private.audit_events(actor_user_id, subject_user_id, action)
    values (auth.uid(), target_user_id, 'account_status_changed');
  return result;
end;
$$;

create or replace function public.admin_list_audit_events(limit_count integer default 50)
returns table (
  id uuid,
  actor_user_id uuid,
  subject_user_id uuid,
  action text,
  occurred_at timestamptz
)
language plpgsql
security definer
set search_path = public, gth_private
as $$
begin
  if not public.is_current_user_administrator()
     or coalesce(auth.jwt() ->> 'aal', 'aal1') <> 'aal2' then
    raise exception 'administrator authorization required' using errcode = '42501';
  end if;
  return query select a.id, a.actor_user_id, a.subject_user_id, a.action, a.occurred_at
    from gth_private.audit_events a
    order by a.occurred_at desc
    limit greatest(1, least(coalesce(limit_count, 50), 200));
end;
$$;

revoke all on function public.admin_list_customers() from public, anon;
revoke all on function public.admin_set_account_status(uuid, text) from public, anon;
revoke all on function public.admin_list_audit_events(integer) from public, anon;
grant execute on function public.admin_list_customers() to authenticated;
grant execute on function public.admin_set_account_status(uuid, text) to authenticated;
grant execute on function public.admin_list_audit_events(integer) to authenticated;
