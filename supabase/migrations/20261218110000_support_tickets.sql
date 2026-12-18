begin;

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(btrim(email)) between 3 and 320),
  message text not null check (char_length(btrim(message)) between 5 and 4000),
  source text not null default 'public_web',
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.support_tickets enable row level security;
alter table public.support_tickets force row level security;

create policy support_tickets_public_insert
  on public.support_tickets for insert to anon, authenticated
  with check (true);

create policy support_tickets_admin_select
  on public.support_tickets for select to authenticated
  using ((select public.is_current_user_administrator()));

create policy support_tickets_admin_update
  on public.support_tickets for update to authenticated
  using ((select public.is_current_user_administrator()))
  with check ((select public.is_current_user_administrator()));

revoke all on public.support_tickets from anon;
grant insert on public.support_tickets to anon;
grant insert, select, update on public.support_tickets to authenticated;
grant all on public.support_tickets to service_role;

create or replace function public.touch_support_ticket_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger support_tickets_updated_at
before update on public.support_tickets
for each row execute function public.touch_support_ticket_updated_at();

commit;
