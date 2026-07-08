-- Atomic invoice numbering for generate-document (Master Spec §5.5)
create or replace function public.claim_next_invoice_number(p_user_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  claimed integer;
begin
  if auth.uid() is not null and auth.uid() <> p_user_id then
    raise exception 'not authorized';
  end if;

  update public.company_profiles
  set
    next_invoice_number = coalesce(next_invoice_number, 1001) + 1,
    updated_at = now()
  where id = p_user_id
  returning next_invoice_number - 1 into claimed;

  if claimed is null then
    raise exception 'company profile not found';
  end if;

  return claimed;
end;
$$;

revoke all on function public.claim_next_invoice_number(uuid) from public;
grant execute on function public.claim_next_invoice_number(uuid) to service_role;
