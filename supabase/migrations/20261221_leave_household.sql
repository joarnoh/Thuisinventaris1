-- Allow a non-owner to leave their current household without affecting shared data.
-- Owners must transfer ownership first; the last remaining member cannot orphan a household.
create or replace function public.leave_household()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_household_id uuid;
  v_role text;
  v_member_count bigint;
begin
  if auth.uid() is null then
    raise exception 'Je moet ingelogd zijn om een familie te verlaten.';
  end if;

  select household_id, role
    into v_household_id, v_role
  from public.members
  where user_id = auth.uid()
  for update;

  if v_household_id is null then
    raise exception 'Je bent niet gekoppeld aan een familie.';
  end if;

  if v_role = 'owner' then
    raise exception 'De eigenaar kan de familie niet verlaten. Draag eerst het eigenaarschap over.';
  end if;

  select count(*)
    into v_member_count
  from public.members
  where household_id = v_household_id;

  if v_member_count <= 1 then
    raise exception 'De laatste gebruiker kan de familie niet verlaten.';
  end if;

  delete from public.members
  where household_id = v_household_id
    and user_id = auth.uid();

  if not found then
    raise exception 'Je lidmaatschap kon niet worden gevonden.';
  end if;
end;
$$;

revoke all on function public.leave_household() from public;
revoke all on function public.leave_household() from anon;
grant execute on function public.leave_household() to authenticated;
