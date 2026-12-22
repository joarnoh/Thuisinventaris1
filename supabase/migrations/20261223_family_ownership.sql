-- Herstel voor bestaande installaties: uitnodigingen accepteren, eigenaarschap en handleidingen.
-- Voer dit hele bestand één keer uit in Supabase -> SQL Editor. Opnieuw uitvoeren kan geen kwaad.
begin;

-- ===== Handleidingen verhuizen mee met hun voorwerp =====
-- Zonder "on update cascade" mislukt het samenvoegen van families zodra een voorwerp een handleiding heeft.
alter table public.manuals drop constraint if exists manuals_household_item_fk;
alter table public.manuals add constraint manuals_household_item_fk
  foreign key (household_id, item_id) references public.items (household_id, id)
  on update cascade on delete cascade;

-- Een nieuwe handleiding mag alleen verwijzen naar een bestand in de map van het eigen huishouden.
drop policy if exists "handleidingen toevoegen aan eigen huishouden" on public.manuals;
create policy "handleidingen toevoegen aan eigen huishouden"
  on public.manuals for insert to authenticated
  with check (
    public.is_member(household_id)
    and uploaded_by = auth.uid()
    and split_part(storage_path, '/', 1) = household_id::text
  );

-- Meeverhuisde bestanden staan nog in de oude map: geef toegang via de rij in manuals.
drop policy if exists "huishouden mag handleidingen lezen" on storage.objects;
create policy "huishouden mag handleidingen lezen"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'manuals'
    and (
      exists (
        select 1 from public.members m
        where m.user_id = auth.uid()
          and m.household_id::text = (storage.foldername(name))[1]
      )
      or exists (
        select 1 from public.manuals h
        where h.storage_path = name and public.is_member(h.household_id)
      )
    )
  );

drop policy if exists "huishouden mag eigen handleidingen verwijderen" on storage.objects;
create policy "huishouden mag eigen handleidingen verwijderen"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'manuals'
    and (
      exists (
        select 1 from public.members m
        where m.user_id = auth.uid()
          and m.household_id::text = (storage.foldername(name))[1]
      )
      or exists (
        select 1 from public.manuals h
        where h.storage_path = name and public.is_member(h.household_id)
      )
    )
  );

-- Ingelogde gebruikers hadden hier onnodig ook rechten als TRUNCATE.
revoke all on public.manuals from anon, authenticated;
grant select, insert, delete on public.manuals to authenticated;

-- ===== Uitnodigingslink accepteren =====
-- Wie als enige in een eigen familie zit, neemt locaties, voorwerpen en handleidingen mee.
create or replace function public.accept_invitation_link(p_token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_invitation public.invitations%rowtype;
  v_old_household_id uuid;
  v_old_role text;
  v_member_count integer;
  v_location record;
  v_item record;
  v_new_location_id uuid;
  v_new_location_name text;
  v_suffix integer;
  v_new_qr text;
  v_qr_number bigint;
begin
  if v_user is null then
    raise exception 'Je moet ingelogd zijn.';
  end if;

  if p_token is null or pg_catalog.length(p_token) > 100 then
    raise exception 'Ongeldige uitnodigingslink.';
  end if;

  select * into v_invitation
  from public.invitations
  where token_hash = pg_catalog.encode(
      extensions.digest(pg_catalog.convert_to(p_token, 'UTF8'), 'sha256'), 'hex')
    and used_at is null
    and expires_at > pg_catalog.now()
  for update;

  if not found then
    raise exception 'Deze uitnodigingslink is ongeldig of verlopen.';
  end if;

  select household_id, role into v_old_household_id, v_old_role
  from public.members
  where user_id = v_user
  for update;

  if found then
    if v_old_household_id = v_invitation.household_id then
      raise exception 'Je bent al lid van deze familie.';
    end if;

    select count(*) into v_member_count
    from public.members
    where household_id = v_old_household_id;

    if v_member_count > 1 and v_old_role = 'owner' then
      raise exception 'Draag eerst het eigenaarschap van je huidige familie over.';
    end if;

    if v_member_count = 1 then
      -- Hoogste QR-nummer in beide families: daarna doornummeren voorkomt dubbele codes.
      select coalesce(max(substring(qr from '^QR([0-9]{1,15})$')::bigint), 0)
      into v_qr_number
      from public.items
      where household_id in (v_old_household_id, v_invitation.household_id);

      for v_location in
        select id, name from public.locations
        where household_id = v_old_household_id
        order by created_at, id
      loop
        v_new_location_name := v_location.name;
        v_suffix := 1;

        while exists (
          select 1 from public.locations
          where household_id = v_invitation.household_id
            and pg_catalog.lower(name) = pg_catalog.lower(v_new_location_name)
        ) loop
          v_new_location_name :=
            pg_catalog.left(v_location.name, 60) || ' (overgezet ' || v_suffix || ')';
          v_suffix := v_suffix + 1;
        end loop;

        v_new_location_id := pg_catalog.gen_random_uuid();

        insert into public.locations (id, household_id, name)
        values (v_new_location_id, v_invitation.household_id, v_new_location_name);

        for v_item in
          select id, qr from public.items
          where household_id = v_old_household_id and location_id = v_location.id
          order by created_at, id
        loop
          v_new_qr := v_item.qr;

          if exists (
            select 1 from public.items
            where household_id = v_invitation.household_id and qr = v_new_qr
          ) then
            v_qr_number := v_qr_number + 1;
            v_new_qr := 'QR' || v_qr_number;
          end if;

          update public.items
          set household_id = v_invitation.household_id,
              location_id = v_new_location_id,
              qr = v_new_qr
          where id = v_item.id;
        end loop;
      end loop;

      delete from public.locations where household_id = v_old_household_id;
      delete from public.members where household_id = v_old_household_id and user_id = v_user;
      delete from public.households where id = v_old_household_id;
    else
      delete from public.members where household_id = v_old_household_id and user_id = v_user;
    end if;
  end if;

  insert into public.members (household_id, user_id, role)
  values (v_invitation.household_id, v_user, 'member');

  update public.invitations set used_at = pg_catalog.now() where id = v_invitation.id;

  return v_invitation.household_id;
end $$;

-- ===== Eigenaarschap overdragen =====
-- Alleen de eigenaar krijgt de namen van de andere leden te zien (zonder naam: het e-mailadres).
create or replace function public.list_transfer_candidates()
returns table (user_id uuid, name text)
language sql stable security definer set search_path = '' as $$
  select m.user_id,
    coalesce(
      nullif(pg_catalog.concat_ws(' ', nullif(p.first_name, ''), nullif(p.prefix, ''), nullif(p.last_name, '')), ''),
      nullif(p.username, ''),
      u.email::text,
      'Familielid'
    )
  from public.members me
  join public.members m on m.household_id = me.household_id and m.user_id <> me.user_id
  join auth.users u on u.id = m.user_id
  left join public.profiles p on p.user_id = m.user_id
  where me.user_id = auth.uid() and me.role = 'owner'
  order by m.joined_at, m.user_id
$$;

create or replace function public.transfer_household_ownership(p_new_owner uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_household_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Je moet ingelogd zijn.';
  end if;

  select household_id into v_household_id
  from public.members
  where user_id = auth.uid() and role = 'owner'
  for update;

  if not found then
    raise exception 'Alleen de eigenaar kan het eigenaarschap overdragen.';
  end if;

  if p_new_owner is null or p_new_owner = auth.uid() then
    raise exception 'Kies een ander familielid.';
  end if;

  update public.members set role = 'owner'
  where household_id = v_household_id and user_id = p_new_owner;

  if not found then
    raise exception 'Deze persoon is geen lid van je familie.';
  end if;

  update public.members set role = 'member'
  where household_id = v_household_id and user_id = auth.uid();
end $$;

-- ===== Eigen account definitief verwijderen =====
-- Vertrekt de eigenaar, dan wordt het langst aangesloten lid eigenaar. Alleen een leeg eigen huishouden verdwijnt.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_household_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Niet ingelogd';
  end if;

  select household_id into v_household_id
  from public.members
  where user_id = auth.uid();

  if v_household_id is not null then
    perform 1 from public.households where id = v_household_id for update;
  end if;

  delete from auth.users where id = auth.uid();

  if v_household_id is null then
    return;
  end if;

  if not exists (select 1 from public.members where household_id = v_household_id) then
    delete from public.households where id = v_household_id;
  elsif not exists (
    select 1 from public.members where household_id = v_household_id and role = 'owner'
  ) then
    update public.members set role = 'owner'
    where household_id = v_household_id
      and user_id = (
        select user_id from public.members
        where household_id = v_household_id
        order by joined_at, user_id
        limit 1
      );
  end if;
end $$;

-- ===== Rechten op de functies =====
revoke execute on function
  public.accept_invitation_link(text), public.list_transfer_candidates(),
  public.transfer_household_ownership(uuid), public.delete_my_account()
  from public, anon;
grant execute on function
  public.accept_invitation_link(text), public.list_transfer_candidates(),
  public.transfer_household_ownership(uuid), public.delete_my_account()
  to authenticated;

-- ===== Bestaande families zonder eigenaar herstellen =====
update public.members m
set role = 'owner'
where not exists (
    select 1 from public.members o
    where o.household_id = m.household_id and o.role = 'owner'
  )
  and m.user_id = (
    select f.user_id from public.members f
    where f.household_id = m.household_id
    order by f.joined_at, f.user_id
    limit 1
  );

commit;
