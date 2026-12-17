begin;

select '1..1';

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000001', 'first@example.test'),
  ('00000000-0000-4000-8000-000000000002', 'second@example.test');

insert into public.customer_profiles (user_id, display_name) values
  ('00000000-0000-4000-8000-000000000001', 'First'),
  ('00000000-0000-4000-8000-000000000002', 'Second');

insert into public.customer_account_status (user_id)
select user_id from public.customer_profiles;
insert into public.user_preferences (user_id)
select user_id from public.customer_profiles;
insert into public.policy_acceptances (user_id, policy_code, policy_version)
select user_id, 'terms', '1' from public.customer_profiles;

set local role anon;
do $$
begin
  begin
    perform * from public.customer_profiles;
    raise exception 'Anonymous role could read customer profiles';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated","is_anonymous":true}';

do $$
begin
  if exists (select from public.customer_profiles) then
    raise exception 'Anonymous Auth identity could read a customer profile';
  end if;
end;
$$;

set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated","is_anonymous":false,"user_metadata":{"role":"administrator"}}';

do $$
begin
  if public.is_current_user_administrator() then
    raise exception 'User metadata could spoof administrator authorization';
  end if;
  if (select status from public.customer_account_status where user_id = auth.uid()) <> 'active' then
    raise exception 'Standard onboarding did not default the account to active';
  end if;
end;
$$;

do $$
begin
  if (select array_agg(display_name) from public.customer_profiles) is distinct from array['First']
    or (select count(*) from public.customer_account_status where user_id = auth.uid()) <> 1
    or (select count(*) from public.user_preferences where user_id = auth.uid()) <> 1
    or (select count(*) from public.policy_acceptances where user_id = auth.uid()) <> 1
    or exists (select from public.customer_account_status where user_id <> auth.uid())
    or exists (select from public.user_preferences where user_id <> auth.uid())
    or exists (select from public.policy_acceptances where user_id <> auth.uid())
  then
    raise exception 'Customer row isolation failed';
  end if;

  update public.user_preferences set theme = 'dark' where user_id <> auth.uid();
  if found then raise exception 'Customer modified another customer preference'; end if;
  update public.user_preferences set theme = 'dark' where user_id = auth.uid();
  if not found then raise exception 'Customer could not edit own preference'; end if;
  update public.customer_profiles set display_name = 'Updated' where user_id = auth.uid();
  if not found then raise exception 'Customer could not edit own display name'; end if;

  begin
    update public.customer_profiles set user_id = '00000000-0000-4000-8000-000000000002';
    raise exception 'Customer could change record ownership';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.customer_account_status set status = 'active';
    raise exception 'Customer could change account status';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into gth_private.user_roles (user_id, role_code) values (auth.uid(), 'administrator');
    raise exception 'Customer could assign administrator role';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.policy_acceptances (user_id, policy_code, policy_version)
    values (auth.uid(), 'terms', '2');
    raise exception 'Customer could bypass trusted acceptance writer';
  exception when insufficient_privilege then null;
  end;
  begin
    perform * from gth_private.audit_events;
    raise exception 'Customer could read audit events';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into gth_private.audit_events (action) values ('spoofed');
    raise exception 'Customer could write audit events';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into gth_private.account_security_events (event_type) values ('spoofed');
    raise exception 'Customer could write security events';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

set local role service_role;
insert into gth_private.audit_events (action) values ('trusted_test');
insert into gth_private.account_security_events (event_type) values ('trusted_test');
do $$
begin
  begin
    update gth_private.audit_events set action = 'changed';
    raise exception 'Service role could rewrite audit history';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from gth_private.account_security_events;
    raise exception 'Service role could delete security history';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

select 'ok 1 - Customer isolation, restricted privileges and trusted event writers';
rollback;
