-- Thuisinventaris: volledige database en beveiliging voor een NIEUW Supabase-project.
-- Plak dit hele bestand in Supabase -> SQL Editor -> Run. Eén keer uitvoeren.
-- Bestaat je database al? Gebruik dan alleen de nieuwe bestanden in supabase/migrations.
begin;

create extension if not exists pgcrypto with schema extensions;

-- ===== Tabellen =====
create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Mijn huishouden' check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now()
);

create table public.members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  primary key (household_id, user_id)
);
-- iedereen hoort bij hooguit één familie
create unique index members_one_family_per_user on public.members (user_id);

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text check (char_length(username) <= 40),
  first_name text check (char_length(first_name) <= 60),
  prefix text check (char_length(prefix) <= 20),
  last_name text check (char_length(last_name) <= 60),
  phone text check (char_length(phone) <= 30),
  birthdate date,
  avatar text check (char_length(avatar) <= 150000),
  updated_at timestamptz not null default now()
);

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (household_id, id)
);
create unique index locations_naam_uniek on public.locations (household_id, lower(name));

create table public.items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  location_id uuid not null,
  name text not null check (char_length(name) between 1 and 120),
  quantity int not null default 1 check (quantity between 1 and 9999),
  qr text not null check (char_length(qr) between 2 and 20),
  loaned_to text check (char_length(loaned_to) <= 80),
  loan_date date,
  expiry date,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  description text constraint items_description_length_check check (description is null or char_length(description) <= 2000),
  category text constraint items_category_length_check check (category is null or char_length(category) <= 120),
  brand text constraint items_brand_length_check check (brand is null or char_length(brand) <= 120),
  model text constraint items_model_length_check check (model is null or char_length(model) <= 120),
  serial_number text constraint items_serial_number_length_check check (serial_number is null or char_length(serial_number) <= 120),
  ean text constraint items_ean_length_check check (ean is null or char_length(ean) <= 14),
  isbn text constraint items_isbn_length_check check (isbn is null or char_length(isbn) <= 17),
  author text constraint items_author_length_check check (author is null or char_length(author) <= 180),
  estimated_value numeric(12,2) constraint items_estimated_value_check check (estimated_value is null or estimated_value >= 0),
  unique (household_id, qr),
  unique (household_id, id),
  -- een voorwerp kan alleen op een locatie van hetzelfde huishouden liggen
  foreign key (household_id, location_id) references public.locations (household_id, id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  email text check (email = lower(email) and char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  invited_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  -- alleen de hash van de link wordt bewaard, nooit de link zelf
  token_hash text,
  expires_at timestamptz,
  used_at timestamptz,
  unique (household_id, email)
);
create unique index invitations_token_hash_unique on public.invitations (token_hash) where token_hash is not null;

create table public.manuals (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  item_id uuid not null,
  title text not null check (char_length(title) between 1 and 120),
  storage_path text not null unique,
  file_name text not null check (char_length(file_name) between 1 and 180),
  mime_type text not null,
  file_size bigint not null check (file_size between 1 and 20971520),
  uploaded_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint manuals_household_item_fk
    foreign key (household_id, item_id)
    references public.items(household_id, id)
    on update cascade on delete cascade
);

create index manuals_household_created_idx
  on public.manuals(household_id, created_at desc);

-- ===== Wie zit er in welk huishouden =====
create function public.is_member(h uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where household_id = h and user_id = auth.uid())
$$;

-- ===== Row Level Security: de database zelf bepaalt wie wat mag zien =====
alter table public.households enable row level security;
alter table public.members enable row level security;
alter table public.profiles enable row level security;
alter table public.locations enable row level security;
alter table public.items enable row level security;
alter table public.invitations enable row level security;
alter table public.manuals enable row level security;

create policy "eigen huishouden zien" on public.households for select to authenticated using (public.is_member(id));
create policy "familieleden zien eigen familieleden" on public.members for select to authenticated using (public.is_member(household_id));
create policy "eigen profiel" on public.profiles for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "locaties van eigen huishouden" on public.locations for all to authenticated using (public.is_member(household_id)) with check (public.is_member(household_id));
create policy "voorwerpen van eigen huishouden" on public.items for all to authenticated using (public.is_member(household_id)) with check (public.is_member(household_id));
create policy "eigenaar ziet uitnodigingen" on public.invitations for select to authenticated
  using (exists (
    select 1 from public.members m
    where m.household_id = invitations.household_id and m.user_id = auth.uid() and m.role = 'owner'
  ));
create policy "eigenaar maakt uitnodigingen" on public.invitations for insert to authenticated
  with check (invited_by = auth.uid() and exists (
    select 1 from public.members m
    where m.household_id = invitations.household_id and m.user_id = auth.uid() and m.role = 'owner'
  ));
create policy "eigenaar trekt uitnodigingen in" on public.invitations for delete to authenticated
  using (exists (
    select 1 from public.members m
    where m.household_id = invitations.household_id and m.user_id = auth.uid() and m.role = 'owner'
  ));
create policy "handleidingen van eigen huishouden lezen" on public.manuals for select to authenticated using (public.is_member(household_id));
create policy "handleidingen toevoegen aan eigen huishouden"
  on public.manuals for insert to authenticated
  with check (
    public.is_member(household_id)
    and uploaded_by = auth.uid()
    and split_part(storage_path, '/', 1) = household_id::text
  );
create policy "handleidingen verwijderen uit eigen huishouden" on public.manuals for delete to authenticated using (public.is_member(household_id));

-- ===== Nieuw account: leeg profiel; een familie maak of kies je daarna zelf =====
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===== Familie aanmaken =====
create function public.create_household() returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_household uuid;
begin
  if v_user is null then
    raise exception 'Je moet ingelogd zijn.';
  end if;

  if exists (select 1 from public.members where user_id = v_user) then
    raise exception 'Je bent al lid van een familie.';
  end if;

  insert into public.households default values returning id into v_household;
  insert into public.members (household_id, user_id, role) values (v_household, v_user, 'owner');

  return v_household;
end $$;

-- ===== Uitnodigingslink maken: 7 dagen geldig, één keer te gebruiken =====
create function public.create_invitation_link(p_household_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_token text;
begin
  if v_user is null then
    raise exception 'Je moet ingelogd zijn.';
  end if;

  if not exists (
    select 1 from public.members
    where household_id = p_household_id and user_id = v_user and role = 'owner'
  ) then
    raise exception 'Alleen de eigenaar mag uitnodigen.';
  end if;

  v_token := pg_catalog.gen_random_uuid()::text;

  insert into public.invitations (household_id, email, invited_by, token_hash, expires_at)
  values (
    p_household_id, null, v_user,
    pg_catalog.encode(extensions.digest(pg_catalog.convert_to(v_token, 'UTF8'), 'sha256'), 'hex'),
    pg_catalog.now() + interval '7 days'
  );

  return v_token;
end $$;

-- ===== Uitnodigingslink accepteren =====
-- Wie als enige in een eigen familie zit, neemt locaties, voorwerpen, dozen, bestanden en de boodschappenlijst mee.
create function public.accept_invitation_link(p_token text) returns uuid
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

      update public.shopping_items set household_id = v_invitation.household_id
      where household_id = v_old_household_id;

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

-- ===== Familie verlaten (niet voor de eigenaar) =====
create function public.leave_household()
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

-- ===== Eigenaarschap overdragen =====
-- Alleen de eigenaar krijgt de namen van de andere leden te zien (zonder naam: het e-mailadres).
create function public.list_transfer_candidates()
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

create function public.transfer_household_ownership(p_new_owner uuid) returns void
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
create function public.delete_my_account() returns void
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

-- ===== Rechten: anonieme bezoekers mogen niets, leden alleen wat de app nodig heeft =====
revoke all on all tables in schema public from anon, authenticated;
grant select on public.households, public.members to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.locations, public.invitations, public.manuals to authenticated;
grant select, insert, update, delete on public.items to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function
  public.is_member(uuid), public.create_household(), public.create_invitation_link(uuid),
  public.accept_invitation_link(text), public.leave_household(), public.list_transfer_candidates(),
  public.transfer_household_ownership(uuid), public.delete_my_account()
  from public, anon;
grant execute on function
  public.is_member(uuid), public.create_household(), public.create_invitation_link(uuid),
  public.accept_invitation_link(text), public.leave_household(), public.list_transfer_candidates(),
  public.transfer_household_ownership(uuid), public.delete_my_account()
  to authenticated;

-- ===== Boedelverdeling =====
create table public.estate_parties (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  -- verhouding: 1 en 1 is ieder de helft, 2 en 1 is twee derde en een derde
  share int not null default 1 check (share between 1 and 1000),
  created_at timestamptz not null default now()
);
create index estate_parties_household_idx on public.estate_parties (household_id);

-- Een voorwerp gaat naar hooguit één persoon. Geen rij betekent: nog niet verdeeld.
create table public.estate_allocations (
  item_id uuid primary key references public.items(id) on delete cascade,
  party_id uuid not null references public.estate_parties(id) on delete cascade
);
create index estate_allocations_party_idx on public.estate_allocations (party_id);

alter table public.estate_parties enable row level security;
alter table public.estate_allocations enable row level security;

create policy "verdeling: personen van eigen huishouden" on public.estate_parties
  for all to authenticated
  using (public.is_member(household_id)) with check (public.is_member(household_id));

-- Voorwerp en persoon moeten bij hetzelfde, eigen huishouden horen.
create policy "verdeling: toewijzingen van eigen huishouden" on public.estate_allocations
  for all to authenticated
  using (exists (
    select 1 from public.estate_parties p
    where p.id = estate_allocations.party_id and public.is_member(p.household_id)
  ))
  with check (exists (
    select 1 from public.estate_parties p
    join public.items i on i.household_id = p.household_id
    where p.id = estate_allocations.party_id
      and i.id = estate_allocations.item_id
      and public.is_member(p.household_id)
  ));

revoke all on public.estate_parties, public.estate_allocations from anon, authenticated;
grant select, insert, delete on public.estate_parties to authenticated;
grant update (name, share) on public.estate_parties to authenticated;
grant select, insert, update, delete on public.estate_allocations to authenticated;

-- ===== Dozen met QR-code =====
create table public.boxes (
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
create index boxes_household_idx on public.boxes (household_id, location_id);

-- Een voorwerp zit in hooguit één doos.
create table public.box_items (
  item_id uuid primary key references public.items(id) on delete cascade,
  box_id uuid not null references public.boxes(id) on delete cascade
);
create index box_items_box_idx on public.box_items (box_id);

alter table public.boxes enable row level security;
alter table public.box_items enable row level security;

create policy "dozen van eigen huishouden" on public.boxes for all to authenticated
  using (public.is_member(household_id)) with check (public.is_member(household_id));

-- Voorwerp en doos moeten bij hetzelfde, eigen huishouden horen.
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
create function public.leave_box_on_move() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.box_items bi using public.boxes b
  where bi.item_id = new.id and b.id = bi.box_id and b.location_id <> new.location_id;
  return null;
end $$;
create trigger items_leave_box_on_move after update of location_id on public.items
  for each row when (old.location_id is distinct from new.location_id)
  execute function public.leave_box_on_move();

-- Doos en inhoud in één keer opslaan. De voorwerpen krijgen de locatie van de doos.
create function public.save_box(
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
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  -- wie zijn account verwijdert, neemt zijn berichten mee
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) <= 2000 and body ~ '\S'),
  created_at timestamptz not null default now()
);
create index messages_household_idx on public.messages (household_id, created_at desc, id desc);
create index messages_user_idx on public.messages (user_id);

alter table public.messages enable row level security;

create policy "familie leest berichten" on public.messages for select to authenticated
  using (public.is_member(household_id));
create policy "familielid stuurt berichten" on public.messages for insert to authenticated
  with check (user_id = auth.uid() and public.is_member(household_id));
create policy "eigen berichten verwijderen" on public.messages for delete to authenticated
  using (user_id = auth.uid() and public.is_member(household_id));

-- Namen voor in de chat; andere profielgegevens blijven privé.
create function public.list_household_members()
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

-- Privé-opslag: bestanden zijn niet publiek en worden alleen via tijdelijke signed URLs geopend.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'manuals',
  'manuals',
  false,
  20971520,
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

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

create policy "huishouden mag handleidingen uploaden"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'manuals'
    and exists (
      select 1 from public.members m
      where m.user_id = auth.uid()
        and m.household_id::text = (storage.foldername(name))[1]
    )
  );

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

-- ===== Waarde zoeken: cache en daglimiet, alleen voor de serverfunctie price-search =====
create table public.price_cache (
  key text primary key,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create table public.price_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  searches int not null default 0,
  primary key (user_id, day)
);

alter table public.price_cache enable row level security;
alter table public.price_usage enable row level security;
revoke all on public.price_cache, public.price_usage from public, anon, authenticated;
grant select, insert, update, delete on public.price_cache, public.price_usage to service_role;

-- Telt een zoekopdracht mee en zegt of die nog binnen de daglimiet valt. Ruimt meteen oude regels op.
create or replace function public.use_price_search(p_user uuid, p_limit int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare n int;
begin
  delete from public.price_usage where day < current_date - 7;
  delete from public.price_cache where created_at < now() - interval '30 days';
  insert into public.price_usage as u (user_id, day, searches) values (p_user, current_date, 1)
    on conflict (user_id, day) do update set searches = u.searches + 1 where u.searches < p_limit
    returning searches into n;
  return n is not null;
end;
$$;

revoke all on function public.use_price_search(uuid, int) from public, anon, authenticated;
grant execute on function public.use_price_search(uuid, int) to service_role;

-- ===== Aankoop, garantie en prullenbak =====
alter table public.items add column if not exists purchase_date date;
alter table public.items add column if not exists purchase_price numeric(12,2)
  constraint items_purchase_price_check check (purchase_price >= 0);
alter table public.items add column if not exists warranty_until date;
-- Gevuld: het voorwerp ligt in de prullenbak. De app verwijdert het na 30 dagen definitief, met de bestanden erbij.
alter table public.items add column if not exists deleted_at timestamptz;

-- ===== Foto's en bonnen =====
-- Ze staan bij de handleidingen: zelfde privé-opslag, zelfde toegangsregels.
alter table public.manuals add column if not exists kind text not null default 'manual'
  constraint manuals_kind_check check (kind in ('manual', 'photo', 'receipt'));
-- Klein voorbeeld voor in de lijst, zodat de app niet elke foto hoeft op te halen.
alter table public.manuals add column if not exists thumb text
  constraint manuals_thumb_check check (char_length(thumb) <= 30000 and thumb ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$');
create index if not exists manuals_item_idx on public.manuals (item_id);

-- ===== Boodschappenlijst =====
create table if not exists public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null check (char_length(name) <= 120 and name ~ '\S'),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists shopping_items_household_idx on public.shopping_items (household_id, created_at);
alter table public.shopping_items enable row level security;
drop policy if exists "boodschappen van eigen huishouden" on public.shopping_items;
create policy "boodschappen van eigen huishouden" on public.shopping_items for all to authenticated
  using (public.is_member(household_id)) with check (public.is_member(household_id));
revoke all on public.shopping_items from anon, authenticated;
grant select, delete, insert (household_id, name), update (name, done) on public.shopping_items to authenticated;

-- ===== Meldingen op telefoon en computer =====
-- Eén rij per apparaat. Alleen bekende meldingsdiensten van browsers, zodat de server nergens anders heen stuurt.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique check (
    char_length(endpoint) <= 1000 and
    endpoint ~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)*(push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com))/'
  ),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{22}$'),
  lang text not null default 'nl' check (lang in ('nl', 'en', 'de', 'fr', 'zh')),
  chat boolean not null default true,
  reminders boolean not null default true,
  reminded_on date not null default current_date,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

-- Sleutelpaar waarmee de server zich bij de meldingsdiensten bekendmaakt. De functie push maakt het zelf aan.
create table if not exists public.push_keys (
  id boolean primary key default true check (id),
  public_key text not null,
  private_key jsonb not null
);
alter table public.messages add column if not exists pushed boolean not null default false;

alter table public.push_subscriptions enable row level security;
alter table public.push_keys enable row level security;
drop policy if exists "eigen apparaten zien" on public.push_subscriptions;
create policy "eigen apparaten zien" on public.push_subscriptions for select to authenticated using (user_id = auth.uid());
drop policy if exists "eigen apparaten verwijderen" on public.push_subscriptions;
create policy "eigen apparaten verwijderen" on public.push_subscriptions for delete to authenticated using (user_id = auth.uid());
revoke all on public.push_subscriptions, public.push_keys from public, anon, authenticated;
grant select, delete on public.push_subscriptions to authenticated, service_role;
grant select, insert on public.push_keys to service_role;

-- Apparaat aanmelden of bijwerken. Logt iemand anders in op hetzelfde apparaat, dan vervalt de oude aanmelding.
create or replace function public.save_push_subscription(
  p_endpoint text, p_p256dh text, p_auth text, p_lang text, p_chat boolean, p_reminders boolean
) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'Je moet ingelogd zijn.';
  end if;
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id <> v_user;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth, lang, chat, reminders)
  values (v_user, p_endpoint, p_p256dh, p_auth, p_lang, p_chat, p_reminders)
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth,
    lang = excluded.lang, chat = excluded.chat, reminders = excluded.reminders;
  -- hooguit tien apparaten per persoon
  delete from public.push_subscriptions where id in (
    select id from public.push_subscriptions where user_id = v_user
    order by (endpoint = p_endpoint) desc, created_at desc, id offset 10
  );
end $$;

-- Wie een melding krijgt van een chatbericht. Kan maar één keer per bericht, en alleen door de afzender zelf.
create or replace function public.push_message(p_message uuid, p_user uuid)
returns table (id uuid, endpoint text, p256dh text, auth text, lang text, sender text, body text)
language sql volatile security definer set search_path = '' as $$
  with claimed as (
    update public.messages m set pushed = true
    where m.id = p_message and m.user_id = p_user and not m.pushed
      and m.created_at > pg_catalog.now() - interval '5 minutes'
    returning m.household_id, m.body
  )
  select s.id, s.endpoint, s.p256dh, s.auth, s.lang,
    coalesce(nullif(p.first_name, ''), nullif(p.username, '')), c.body
  from claimed c
  join public.members mb on mb.household_id = c.household_id and mb.user_id <> p_user
  join public.push_subscriptions s on s.user_id = mb.user_id and s.chat
  left join public.profiles p on p.user_id = p_user
$$;

-- Herinneringen die sinds de vorige keer aan de beurt zijn. Elk apparaat komt hooguit één keer per dag voorbij.
create or replace function public.push_due_reminders()
returns table (id uuid, endpoint text, p256dh text, auth text, lang text, due jsonb)
language sql volatile security definer set search_path = '' as $$
  with claimed as (
    update public.push_subscriptions s set reminded_on = current_date
    from (
      select o.id, o.reminded_on from public.push_subscriptions o
      where o.reminders and o.reminded_on < current_date for update
    ) old
    where s.id = old.id
    returning s.id, s.user_id, s.endpoint, s.p256dh, s.auth, s.lang,
      greatest(old.reminded_on, current_date - 7) as since
  )
  select c.id, c.endpoint, c.p256dh, c.auth, c.lang,
    pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('kind', d.kind, 'name', i.name) order by d.day, i.name)
  from claimed c
  join public.members m on m.user_id = c.user_id
  join public.items i on i.household_id = m.household_id and i.deleted_at is null
  cross join lateral (values
    ('expires', i.expiry - 7), ('expired', i.expiry),
    ('warranty', i.warranty_until - 30), ('loan', i.loan_date + 30)
  ) as d(kind, day)
  where d.day > c.since and d.day <= current_date
  group by c.id, c.endpoint, c.p256dh, c.auth, c.lang
$$;

revoke execute on function public.save_push_subscription(text, text, text, text, boolean, boolean) from public, anon;
grant execute on function public.save_push_subscription(text, text, text, text, boolean, boolean) to authenticated;
revoke execute on function public.push_message(uuid, uuid), public.push_due_reminders() from public, anon, authenticated;
grant execute on function public.push_message(uuid, uuid), public.push_due_reminders() to service_role;

commit;

-- ==================== 20270101_security.sql ====================
-- Beveiliging: lid verwijderen, waarschuwing bij uitnodigingen, limieten.
-- Voer dit bestand één keer uit in Supabase -> SQL Editor. Nog een keer uitvoeren kan geen kwaad.
-- Vooraf nodig: 20261228_photos_and_reminders.sql.
begin;

-- De lijst met spullen en de locaties sneller ophalen.
create index if not exists items_household_created_idx on public.items (household_id, created_at, id);

-- ===== Lid verwijderen, alleen door de eigenaar =====
create or replace function public.remove_member(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_household uuid;
begin
  select household_id into v_household from public.members
  where user_id = auth.uid() and role = 'owner' for update;
  if v_household is null then
    raise exception 'Alleen de eigenaar kan leden verwijderen.';
  end if;

  delete from public.members
  where household_id = v_household and user_id = p_user and role <> 'owner' and user_id <> auth.uid();
  if not found then
    raise exception 'Deze persoon is geen lid van je familie.';
  end if;

  -- Het lid kan een link hebben die nog werkt: open uitnodigingen vervallen.
  delete from public.invitations where household_id = v_household and used_at is null;
end $$;
revoke execute on function public.remove_member(uuid) from public, anon;
grant execute on function public.remove_member(uuid) to authenticated;

-- ===== Wat gebeurt er als je een uitnodiging accepteert? =====
create or replace function public.invitation_preview(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_inv public.invitations%rowtype; v_old uuid; v_van text;
begin
  if auth.uid() is null then
    raise exception 'Je moet ingelogd zijn.';
  end if;
  if p_token is null or pg_catalog.length(p_token) > 100 then
    raise exception 'Ongeldige uitnodigingslink.';
  end if;
  select * into v_inv from public.invitations
  where token_hash = pg_catalog.encode(extensions.digest(pg_catalog.convert_to(p_token, 'UTF8'), 'sha256'), 'hex')
    and used_at is null and expires_at > pg_catalog.now();
  if not found then
    raise exception 'Deze uitnodigingslink is ongeldig of verlopen.';
  end if;
  select coalesce(nullif(first_name, ''), nullif(username, '')) into v_van from public.profiles where user_id = v_inv.invited_by;
  select household_id into v_old from public.members where user_id = auth.uid();
  if v_old = v_inv.household_id then
    raise exception 'Je bent al lid van deze familie.';
  end if;
  return pg_catalog.jsonb_build_object('van', v_van, 'lid', v_old is not null,
    'verhuist', v_old is not null and (select count(*) from public.members where household_id = v_old) = 1);
end $$;
revoke execute on function public.invitation_preview(text) from public, anon;
grant execute on function public.invitation_preview(text) to authenticated;

-- ===== Prijzen zoeken: limiet per persoon én voor iedereen samen =====
create or replace function public.start_price_search(p_user uuid, p_limit int, p_total int) returns text
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  -- Eén tegelijk, zodat verzoeken op hetzelfde moment samen niet over de limiet gaan.
  perform pg_catalog.pg_advisory_xact_lock(74481, 2);
  delete from public.price_usage where day < current_date - 7;
  delete from public.price_cache where created_at < now() - interval '30 days';
  if (select coalesce(sum(searches), 0) from public.price_usage where day = current_date) >= p_total then return 'total'; end if;
  insert into public.price_usage as u (user_id, day, searches) values (p_user, current_date, 1)
    on conflict (user_id, day) do update set searches = u.searches + 1 where u.searches < p_limit
    returning searches into n;
  return case when n is null then 'limit' else 'ok' end;
end $$;
revoke execute on function public.start_price_search(uuid, int, int) from public, anon, authenticated;
grant execute on function public.start_price_search(uuid, int, int) to service_role;

-- ===== Maximum per familie, zodat één account de opslag niet kan volzetten =====
create or replace function public.check_room() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_max int := tg_argv[0]::int; n int;
begin
  execute pg_catalog.format('select count(*) from (select 1 from public.%I where household_id = $1 limit $2) q', tg_table_name)
    into n using new.household_id, v_max;
  if n >= v_max then
    raise exception 'Je familie heeft het maximum bereikt. Verwijder eerst iets.';
  end if;
  return new;
end $$;
revoke execute on function public.check_room() from public, anon, authenticated;

do $do$
declare r record;
begin
  for r in select * from (values ('items', 5000), ('locations', 300), ('boxes', 500), ('manuals', 3000),
    ('estate_parties', 50), ('invitations', 100), ('shopping_items', 500), ('messages', 20000)) v(t, m)
  loop
    execute format('drop trigger if exists room on public.%I', r.t);
    execute format('create trigger room before insert on public.%I for each row execute function public.check_room(%L)', r.t, r.m);
  end loop;
end $do$;

create or replace function public.check_message_rate() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.messages where user_id = new.user_id and created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Je stuurt te veel berichten achter elkaar. Wacht een minuut.';
  end if;
  return new;
end $$;
revoke execute on function public.check_message_rate() from public, anon, authenticated;
drop trigger if exists rate on public.messages;
create trigger rate before insert on public.messages for each row execute function public.check_message_rate();

-- Bestanden: hooguit 300 MB en 3000 bestanden per familie.
create or replace function public.storage_room(p_household text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where user_id = auth.uid() and household_id::text = p_household)
    and (select count(*) < 3000 and coalesce(sum((o.metadata->>'size')::bigint), 0) < 300000000
         from storage.objects o where o.bucket_id = 'manuals' and (storage.foldername(o.name))[1] = p_household);
$$;
revoke execute on function public.storage_room(text) from public, anon;
grant execute on function public.storage_room(text) to authenticated;
drop policy if exists "huishouden mag handleidingen uploaden" on storage.objects;
create policy "huishouden mag handleidingen uploaden" on storage.objects for insert to authenticated
  with check (bucket_id = 'manuals' and public.storage_room((storage.foldername(name))[1]));

commit;

notify pgrst, 'reload schema';
