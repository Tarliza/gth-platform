begin;

create or replace function public.create_deposit_request(
  request_amount numeric,
  request_reference text,
  request_note text default null,
  request_pop_path text default null
) returns public.transfer_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.transfer_requests;
  normalized_reference text := upper(btrim(request_reference));
  normalized_pop_path text := btrim(request_pop_path);
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;
  if request_amount is null or request_amount <= 0 then
    raise exception 'Amount must be positive';
  end if;
  if normalized_reference is null or normalized_reference !~ '^GTH-[A-Z0-9]{6,16}$' then
    raise exception 'Invalid payment reference';
  end if;
  if nullif(normalized_pop_path, '') is null then
    raise exception 'Proof of payment is required';
  end if;
  if normalized_pop_path !~ ('^' || (select auth.uid())::text || '/') then
    raise exception 'Proof of payment path is invalid';
  end if;

  insert into public.transfer_requests (
    user_id, transfer_type, amount_zar, reference_code, reference_used,
    note, pop_path
  )
  values (
    (select auth.uid()), 'DEPOSIT', round(request_amount, 2),
    normalized_reference, normalized_reference,
    nullif(btrim(request_note), ''), normalized_pop_path
  )
  returning * into result;
  return result;
end;
$$;

revoke all on function public.create_deposit_request(numeric, text, text, text)
  from public, anon;
grant execute on function public.create_deposit_request(numeric, text, text, text)
  to authenticated;

commit;
