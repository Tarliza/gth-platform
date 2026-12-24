begin;

create or replace function public.admin_list_finance_balances()
returns table (
  user_id uuid,
  user_email text,
  user_name text,
  account_status text,
  available_balance_zar numeric,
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
    select fa.user_id, u.email::text,
      coalesce(nullif(btrim(cp.display_name), ''), nullif(btrim(cp.full_name), ''), fa.user_id::text),
      cas.status::text, fa.available_balance_zar, fa.updated_at
    from public.financial_accounts fa
    join auth.users u on u.id = fa.user_id
    left join public.customer_profiles cp on cp.user_id = fa.user_id
    left join public.customer_account_status cas on cas.user_id = fa.user_id
    order by fa.updated_at desc, fa.user_id;
end;
$$;

revoke all on function public.admin_list_finance_balances() from public, anon;
grant execute on function public.admin_list_finance_balances() to authenticated;

commit;
