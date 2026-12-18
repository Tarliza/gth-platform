begin;

-- Public enquiries may provide only the fields needed to create a new ticket.
-- Defaults keep status open, source public_web, and admin_notes null.
revoke insert on public.support_tickets from anon, authenticated;
grant insert (email, message) on public.support_tickets to anon, authenticated;

commit;
