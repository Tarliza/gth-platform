begin;

create table public.withdrawal_callback_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 200),
  email text not null check (char_length(btrim(email)) between 3 and 320),
  amount_zar numeric(18, 2) check (amount_zar is null or amount_zar > 0),
  note text check (note is null or char_length(note) <= 2000),
  status text not null default 'pending' check (status in ('pending', 'in_review', 'resolved', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.withdrawal_callback_requests enable row level security;
alter table public.withdrawal_callback_requests force row level security;

create policy withdrawal_callback_requests_insert_own on public.withdrawal_callback_requests
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy withdrawal_callback_requests_select_own_or_admin on public.withdrawal_callback_requests
  for select to authenticated using ((select auth.uid()) = user_id or (select public.is_current_user_administrator()));
create policy withdrawal_callback_requests_update_admin on public.withdrawal_callback_requests
  for update to authenticated using ((select public.is_current_user_administrator()))
  with check ((select public.is_current_user_administrator()));

revoke all on public.withdrawal_callback_requests from anon;
grant select, insert on public.withdrawal_callback_requests to authenticated;
grant update(status) on public.withdrawal_callback_requests to authenticated;
grant all on public.withdrawal_callback_requests to service_role;

commit;
