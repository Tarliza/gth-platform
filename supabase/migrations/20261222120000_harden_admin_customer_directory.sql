begin;

-- Keep the existing read-only admin contract, but avoid blank directory labels
-- when a profile was created before display-name provisioning was available.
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
set search_path = ''
as $$
begin
  if not public.is_current_user_administrator() then
    raise exception 'administrator authorization required' using errcode = '42501';
  end if;
  return query
    select
      p.user_id,
      coalesce(nullif(btrim(p.display_name), ''), nullif(btrim(p.full_name), ''), p.user_id::text),
      s.status::text,
      p.created_at,
      p.updated_at
    from public.customer_profiles p
    join public.customer_account_status s on s.user_id = p.user_id
    order by p.created_at desc;
end;
$$;

revoke all on function public.admin_list_customers() from public, anon;
grant execute on function public.admin_list_customers() to authenticated;

commit;
