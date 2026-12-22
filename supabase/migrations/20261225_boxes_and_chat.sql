-- Thuisinventaris: dozen met QR-code en familiechat.
-- Uitvoeren in Supabase -> SQL Editor. Bestaande gegevens blijven ongewijzigd; nogmaals uitvoeren kan geen kwaad.
begin;

-- Nodig om te garanderen dat een doos op een locatie van hetzelfde huishouden staat.
do $$
begin
  if not exists (
    select 1 from pg_constraint c
    where c.conrelid = 'public.locations'::regclass and c.contype in ('u', 'p')
      and (select array_agg(a.attname::text order by a.attname) from pg_attribute a
           where a.attrelid = c.conrelid and a.attnum = any (c.conkey)) = array['household_id', 'id']
  ) then
    alter table public.locations add constraint locations_household_id_id_key unique (household_id, id);
  end if;
end $$;

-- ===== Dozen met QR-code =====
create table if not exists public.boxes (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  location_id uuid not null,
  -- staat in de QR-code op de doos en verandert nooit, ook niet als de doos mee verhuist naar een andere familie
  code text not null unique default 'BOX-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
    check (code ~ '^BOX-[0-9A-F]{8}$'),
  name text not null check (char_length(name) between 1 and 80),
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  foreign key (household_id, location_id) references public.locations (household_id, id)
);
create index if not exists boxes_household_idx on public.boxes (household_id, location_id);

-- Een voorwerp zit in hooguit één doos.
create table if not exists public.box_items (
  item_id uuid primary key references public.items(id) on delete cascade,
  box_id uuid not null references public.boxes(id) on delete cascade
);
create index if not exists box_items_box_idx on public.box_items (box_id);

alter table public.boxes enable row level security;
alter table public.box_items enable row level security;

drop policy if exists "dozen van eigen huishouden" on public.boxes;
create policy "dozen van eigen huishouden" on public.boxes for all to authenticated
  using (public.is_member(household_id)) with check (public.is_member(household_id));

-- Voorwerp en doos moeten bij hetzelfde, eigen huishouden horen.
drop policy if exists "doosinhoud van eigen huishouden" on public.box_items;
create policy "doosinhoud van eigen huishouden" on public.box_items for all to authenticated
  using (exists (
    select 1 from public.boxes b where b.id = box_items.box_id and public.is_member(b.household_id)
  ))
  with check (exists (
    select 1 from public.boxes b
    join public.items i on i.household_id = b.household_id
    where b.id = box_items.box_id and i.id = box_items.item_id and public.is_member(b.household_id)
  ));

-- Verhuist een voorwerp naar een andere plek dan zijn doos, dan zit het niet meer in die doos.
create or replace function public.leave_box_on_move() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.box_items bi using public.boxes b
  where bi.item_id = new.id and b.id = bi.box_id and b.location_id <> new.location_id;
  return null;
end $$;
drop trigger if exists items_leave_box_on_move on public.items;
create trigger items_leave_box_on_move after update of location_id on public.items
  for each row when (old.location_id is distinct from new.location_id)
  execute function public.leave_box_on_move();

-- Doos en inhoud in één keer opslaan. De voorwerpen krijgen de locatie van de doos.
create or replace function public.save_box(
  p_id uuid, p_name text, p_location_id uuid, p_notes text, p_item_ids uuid[]
) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  v_household uuid;
  v_box uuid := p_id;
  v_items uuid[] := coalesce(p_item_ids, '{}');
begin
  select household_id into v_household from public.members where user_id = auth.uid();
  if v_household is null then
    raise exception 'Je bent niet gekoppeld aan een familie.';
  end if;

  if v_box is null then
    v_box := pg_catalog.gen_random_uuid();
    insert into public.boxes (id, household_id, location_id, name, notes)
    values (v_box, v_household, p_location_id, p_name, p_notes);
  else
    update public.boxes set name = p_name, location_id = p_location_id, notes = p_notes
    where id = v_box and household_id = v_household;
    if not found then
      raise exception 'Deze doos bestaat niet meer.';
    end if;
  end if;

  delete from public.box_items where box_id = v_box and item_id <> all (v_items);
  update public.items set location_id = p_location_id
  where household_id = v_household and id = any (v_items) and location_id <> p_location_id;
  insert into public.box_items (item_id, box_id)
  select id, v_box from public.items where household_id = v_household and id = any (v_items)
  on conflict (item_id) do update set box_id = excluded.box_id;

  return v_box;
end $$;

-- ===== Familiechat =====
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  -- wie zijn account verwijdert, neemt zijn berichten mee
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) <= 2000 and body ~ '\S'),
  created_at timestamptz not null default now()
);
create index if not exists messages_household_idx on public.messages (household_id, created_at desc, id desc);
create index if not exists messages_user_idx on public.messages (user_id);

alter table public.messages enable row level security;

drop policy if exists "familie leest berichten" on public.messages;
create policy "familie leest berichten" on public.messages for select to authenticated
  using (public.is_member(household_id));
drop policy if exists "familielid stuurt berichten" on public.messages;
create policy "familielid stuurt berichten" on public.messages for insert to authenticated
  with check (user_id = auth.uid() and public.is_member(household_id));
drop policy if exists "eigen berichten verwijderen" on public.messages;
create policy "eigen berichten verwijderen" on public.messages for delete to authenticated
  using (user_id = auth.uid() and public.is_member(household_id));

-- Namen voor in de chat; andere profielgegevens blijven privé.
create or replace function public.list_household_members()
returns table (user_id uuid, name text)
language sql stable security definer set search_path = '' as $$
  select m.user_id, coalesce(nullif(p.first_name, ''), nullif(p.username, ''))
  from public.members me
  join public.members m on m.household_id = me.household_id
  left join public.profiles p on p.user_id = m.user_id
  where me.user_id = auth.uid()
  order by m.joined_at, m.user_id
$$;

revoke all on public.boxes, public.box_items, public.messages from anon, authenticated;
grant select, delete on public.boxes to authenticated;
grant insert (id, household_id, location_id, name, notes), update (location_id, name, notes) on public.boxes to authenticated;
grant select, insert, update, delete on public.box_items to authenticated;
grant select, delete on public.messages to authenticated;
-- afzender en tijd bepaalt de database zelf
grant insert (household_id, body) on public.messages to authenticated;

revoke execute on function public.leave_box_on_move() from public, anon, authenticated;
revoke execute on function public.save_box(uuid, text, uuid, text, uuid[]), public.list_household_members() from public, anon;
grant execute on function public.save_box(uuid, text, uuid, text, uuid[]), public.list_household_members() to authenticated;

-- Nieuwe berichten direct doorgeven aan open apps (Supabase Realtime houdt zich aan de leesregels hierboven).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
    ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- ===== Uitnodiging accepteren: dozen verhuizen nu mee, verder ongewijzigd =====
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

        -- vóór de voorwerpen, zodat die in hun doos blijven
        update public.boxes
        set household_id = v_invitation.household_id, location_id = v_new_location_id
        where household_id = v_old_household_id and location_id = v_location.id;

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

notify pgrst, 'reload schema';
commit;
