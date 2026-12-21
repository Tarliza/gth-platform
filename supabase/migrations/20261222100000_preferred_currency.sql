begin;

alter table public.user_preferences
  add column if not exists preferred_currency text not null default 'ZAR';

alter table public.user_preferences
  drop constraint if exists user_preferences_preferred_currency_check;

alter table public.user_preferences
  add constraint user_preferences_preferred_currency_check
  check (preferred_currency in ('ZAR', 'USD'));

grant update (theme, preferred_currency) on public.user_preferences to authenticated;

alter table public.support_tickets
  add column if not exists subject text not null default 'Customer enquiry',
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists channel text not null default 'ticket';

alter table public.support_tickets
  drop constraint if exists support_tickets_channel_check;

alter table public.support_tickets
  add constraint support_tickets_channel_check
  check (channel in ('ticket', 'chat'));

create index if not exists support_tickets_user_created_idx
  on public.support_tickets (user_id, created_at desc);

commit;
