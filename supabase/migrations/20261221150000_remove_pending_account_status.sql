begin;

-- Standard onboarding is active by default. Pending was a retired approval
-- state and is no longer exposed through administrator account controls.
update public.customer_account_status
set status = 'active', updated_at = now()
where status = 'pending';

alter table public.customer_account_status
  alter column status set default 'active';

alter table public.customer_account_status
  drop constraint if exists customer_account_status_status_check;

alter table public.customer_account_status
  add constraint customer_account_status_status_check
  check (status in ('active', 'suspended', 'closed'));

create or replace function public.admin_set_account_status(target_user_id uuid, next_status text)
returns public.customer_account_status
language plpgsql
security definer
set search_path = ''
as $$
declare result public.customer_account_status;
begin
  if not public.is_current_user_administrator() then
    raise exception 'administrator authorization required' using errcode = '42501';
  end if;
  if next_status not in ('active', 'suspended', 'closed') then
    raise exception 'invalid account status' using errcode = '22023';
  end if;
  update public.customer_account_status
    set status = next_status, updated_at = now()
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

commit;
