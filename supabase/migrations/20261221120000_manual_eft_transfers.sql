begin;

-- Manual South African EFT funding. All balance changes happen in the RPCs below;
-- the browser never writes balances or ledger rows directly.
create table public.platform_settings (
  key text primary key check (key ~ '^[a-z][a-z0-9_]{0,63}$'),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

insert into public.platform_settings (key, value) values
  ('eft_bank_details', '{"account_holder":"GLOBALTRADEHYPERLIQUID (PTY) LTD","bank":"Absa Bank","account_number":"4129271314","account_type":"Current Account","branch_code":"8599","universal_branch_code":"632005"}'::jsonb)
on conflict (key) do nothing;

create table public.financial_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  available_balance_zar numeric(20,2) not null default 0 check (available_balance_zar >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  transfer_id uuid,
  entry_type text not null check (entry_type in ('deposit_credit','withdrawal_reserved','withdrawal_finalized','withdrawal_released')),
  amount_zar numeric(20,2) not null check (amount_zar > 0),
  balance_delta_zar numeric(20,2) not null,
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create table public.transfer_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  transfer_type text not null check (transfer_type in ('DEPOSIT','WITHDRAWAL')),
  status text not null default 'PENDING' check (status in ('PENDING','APPROVED','REJECTED')),
  amount_zar numeric(20,2) not null check (amount_zar > 0),
  reference_code text not null unique check (reference_code ~ '^GTH-[A-Z0-9]{6,16}$'),
  reference_used text not null check (char_length(btrim(reference_used)) between 1 and 64),
  note text check (note is null or char_length(note) <= 2000),
  pop_path text,
  withdrawal_bank_name text,
  withdrawal_account_holder text,
  withdrawal_account_number text,
  withdrawal_branch_code text,
  withdrawal_account_type text check (withdrawal_account_type is null or withdrawal_account_type in ('Current','Savings')),
  rejection_reason text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (transfer_type = 'DEPOSIT' or (
    withdrawal_bank_name is not null and withdrawal_account_holder is not null and
    withdrawal_account_number is not null and withdrawal_branch_code is not null and
    withdrawal_account_type is not null
  )),
  check (status <> 'REJECTED' or rejection_reason is not null)
);

alter table public.platform_settings enable row level security;
alter table public.financial_accounts enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.transfer_requests enable row level security;
revoke all on public.platform_settings, public.financial_accounts, public.ledger_entries, public.transfer_requests from public, anon, authenticated;

grant select on public.platform_settings to authenticated;
create policy platform_settings_read_authenticated on public.platform_settings
  for select to authenticated using (key = 'eft_bank_details');

grant select on public.financial_accounts to authenticated;
create policy financial_accounts_read_own on public.financial_accounts
  for select to authenticated using (user_id = (select auth.uid()));

grant select on public.ledger_entries to authenticated;
create policy ledger_entries_read_own on public.ledger_entries
  for select to authenticated using (user_id = (select auth.uid()));

grant select on public.transfer_requests to authenticated;
create policy transfer_requests_read_own_or_admin on public.transfer_requests
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_current_user_administrator()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('transfer-pop', 'transfer-pop', false, 5242880, array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update set public = false, file_size_limit = 5242880,
  allowed_mime_types = array['application/pdf','image/jpeg','image/png'];

create policy transfer_pop_insert_own on storage.objects
  for insert to authenticated with check (
    bucket_id = 'transfer-pop' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy transfer_pop_read_own_or_admin on storage.objects
  for select to authenticated using (
    bucket_id = 'transfer-pop' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_current_user_administrator()))
  );
create policy transfer_pop_delete_own on storage.objects
  for delete to authenticated using (
    bucket_id = 'transfer-pop' and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create or replace function public.get_eft_bank_details()
returns jsonb language sql security definer stable set search_path = '' as $$
  select value from public.platform_settings where key = 'eft_bank_details';
$$;
revoke all on function public.get_eft_bank_details() from public, anon;
grant execute on function public.get_eft_bank_details() to authenticated;

create or replace function public.create_deposit_request(
  request_amount numeric, request_reference text, request_note text default null, request_pop_path text default null
) returns public.transfer_requests language plpgsql security definer set search_path = '' as $$
declare result public.transfer_requests;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if request_amount is null or request_amount <= 0 then raise exception 'Amount must be positive'; end if;
  if request_reference !~ '^GTH-[A-Z0-9]{6,16}$' then raise exception 'Invalid payment reference'; end if;
  insert into public.transfer_requests (user_id, transfer_type, amount_zar, reference_code, reference_used, note, pop_path)
  values (auth.uid(), 'DEPOSIT', round(request_amount, 2), upper(btrim(request_reference)), btrim(request_reference), nullif(btrim(request_note), ''), request_pop_path)
  returning * into result;
  return result;
end; $$;

create or replace function public.create_withdrawal_request(
  request_amount numeric, request_bank_name text, request_account_holder text, request_account_number text,
  request_branch_code text, request_account_type text, request_note text default null
) returns public.transfer_requests language plpgsql security definer set search_path = '' as $$
declare result public.transfer_requests; account public.financial_accounts;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if request_amount is null or request_amount <= 0 then raise exception 'Amount must be positive'; end if;
  if request_account_type not in ('Current','Savings') then raise exception 'Invalid account type'; end if;
  insert into public.financial_accounts (user_id) values (auth.uid()) on conflict do nothing;
  select * into account from public.financial_accounts where user_id = auth.uid() for update;
  if account.available_balance_zar < round(request_amount, 2) then raise exception 'Insufficient available balance'; end if;
  update public.financial_accounts set available_balance_zar = available_balance_zar - round(request_amount, 2), updated_at = now() where user_id = auth.uid();
  insert into public.transfer_requests (user_id, transfer_type, amount_zar, reference_code, reference_used, note,
    withdrawal_bank_name, withdrawal_account_holder, withdrawal_account_number, withdrawal_branch_code, withdrawal_account_type)
  values (auth.uid(), 'WITHDRAWAL', round(request_amount, 2), 'GTH-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
    'GTH-WITHDRAWAL', nullif(btrim(request_note), ''), btrim(request_bank_name), btrim(request_account_holder), btrim(request_account_number), btrim(request_branch_code), request_account_type)
  returning * into result;
  insert into public.ledger_entries (user_id, transfer_id, entry_type, amount_zar, balance_delta_zar)
  values (auth.uid(), result.id, 'withdrawal_reserved', result.amount_zar, -result.amount_zar);
  return result;
end; $$;

create or replace function public.list_my_transfer_requests()
returns setof public.transfer_requests language sql security definer stable set search_path = '' as $$
  select * from public.transfer_requests where user_id = auth.uid() order by created_at desc;
$$;

create or replace function public.get_my_available_balance()
returns numeric language sql security definer stable set search_path = '' as $$
  select coalesce((select available_balance_zar from public.financial_accounts where user_id = auth.uid()), 0);
$$;

create or replace function public.admin_list_transfer_requests(request_type text default null, request_status text default null)
returns table (id uuid, user_id uuid, user_email text, user_name text, transfer_type text, status text, amount_zar numeric,
  reference_code text, reference_used text, note text, pop_path text, withdrawal_bank_name text, withdrawal_account_holder text,
  withdrawal_account_number text, withdrawal_branch_code text, withdrawal_account_type text, rejection_reason text,
  reviewed_by uuid, reviewed_at timestamptz, created_at timestamptz) language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_current_user_administrator() then raise exception 'Administrator access required'; end if;
  return query select tr.id, tr.user_id, u.email::text, cp.display_name, tr.transfer_type, tr.status, tr.amount_zar,
    tr.reference_code, tr.reference_used, tr.note, tr.pop_path, tr.withdrawal_bank_name, tr.withdrawal_account_holder,
    tr.withdrawal_account_number, tr.withdrawal_branch_code, tr.withdrawal_account_type, tr.rejection_reason,
    tr.reviewed_by, tr.reviewed_at, tr.created_at
  from public.transfer_requests tr join auth.users u on u.id = tr.user_id left join public.customer_profiles cp on cp.user_id = tr.user_id
  where (request_type is null or tr.transfer_type = request_type) and (request_status is null or tr.status = request_status)
  order by tr.created_at desc;
end; $$;

create or replace function public.admin_review_transfer(request_id uuid, next_status text, reason text default null)
returns public.transfer_requests language plpgsql security definer set search_path = '' as $$
declare transfer public.transfer_requests; account public.financial_accounts;
begin
  if not public.is_current_user_administrator() then raise exception 'Administrator access required'; end if;
  if next_status not in ('APPROVED','REJECTED') then raise exception 'Invalid review status'; end if;
  if next_status = 'REJECTED' and nullif(btrim(reason), '') is null then raise exception 'Rejection reason is required'; end if;
  select * into transfer from public.transfer_requests where id = request_id and status = 'PENDING' for update;
  if not found then raise exception 'Transfer is no longer pending'; end if;
  if transfer.transfer_type = 'DEPOSIT' and next_status = 'APPROVED' then
    insert into public.financial_accounts (user_id) values (transfer.user_id) on conflict do nothing;
    update public.financial_accounts set available_balance_zar = available_balance_zar + transfer.amount_zar, updated_at = now() where user_id = transfer.user_id;
    insert into public.ledger_entries (user_id, transfer_id, entry_type, amount_zar, balance_delta_zar) values (transfer.user_id, transfer.id, 'deposit_credit', transfer.amount_zar, transfer.amount_zar);
  elsif transfer.transfer_type = 'WITHDRAWAL' and next_status = 'APPROVED' then
    insert into public.ledger_entries (user_id, transfer_id, entry_type, amount_zar, balance_delta_zar) values (transfer.user_id, transfer.id, 'withdrawal_finalized', transfer.amount_zar, 0);
  elsif transfer.transfer_type = 'WITHDRAWAL' and next_status = 'REJECTED' then
    insert into public.financial_accounts (user_id) values (transfer.user_id) on conflict do nothing;
    update public.financial_accounts set available_balance_zar = available_balance_zar + transfer.amount_zar, updated_at = now() where user_id = transfer.user_id;
    insert into public.ledger_entries (user_id, transfer_id, entry_type, amount_zar, balance_delta_zar) values (transfer.user_id, transfer.id, 'withdrawal_released', transfer.amount_zar, transfer.amount_zar);
  end if;
  update public.transfer_requests set status = next_status, rejection_reason = case when next_status = 'REJECTED' then btrim(reason) else null end,
    reviewed_by = auth.uid(), reviewed_at = now(), updated_at = now() where id = transfer.id returning * into transfer;
  return transfer;
end; $$;

create or replace function public.admin_update_eft_bank_details(details jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_current_user_administrator() then raise exception 'Administrator access required'; end if;
  if details->>'account_holder' is null or details->>'bank' is null or details->>'account_number' is null or details->>'branch_code' is null then raise exception 'Required bank details missing'; end if;
  update public.platform_settings set value = details, updated_at = now(), updated_by = auth.uid() where key = 'eft_bank_details';
  return details;
end; $$;

revoke all on function public.create_deposit_request(numeric,text,text,text), public.create_withdrawal_request(numeric,text,text,text,text,text,text), public.list_my_transfer_requests(), public.get_my_available_balance(), public.admin_list_transfer_requests(text,text), public.admin_review_transfer(uuid,text,text), public.admin_update_eft_bank_details(jsonb) from public, anon;
grant execute on function public.create_deposit_request(numeric,text,text,text), public.create_withdrawal_request(numeric,text,text,text,text,text,text), public.list_my_transfer_requests(), public.get_my_available_balance() to authenticated;
grant execute on function public.admin_list_transfer_requests(text,text), public.admin_review_transfer(uuid,text,text), public.admin_update_eft_bank_details(jsonb) to authenticated;

create or replace function public.provision_my_account(display_name text default null, full_name text default null, id_number text default null, country text default null, cellphone_number text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  insert into public.customer_profiles (user_id, display_name, full_name, id_number, country, cellphone_number) values (auth.uid(), nullif(btrim(display_name), ''), nullif(btrim(full_name), ''), nullif(btrim(id_number), ''), nullif(btrim(country), ''), nullif(btrim(cellphone_number), '')) on conflict (user_id) do nothing;
  insert into public.customer_account_status (user_id) values (auth.uid()) on conflict do nothing;
  insert into public.user_preferences (user_id) values (auth.uid()) on conflict do nothing;
  insert into public.financial_accounts (user_id) values (auth.uid()) on conflict do nothing;
  insert into gth_private.user_roles (user_id, role_code) values (auth.uid(), 'customer') on conflict (user_id, role_code) do nothing;
end; $$;

commit;
