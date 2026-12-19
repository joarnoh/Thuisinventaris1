-- Thuisinventaris: database en beveiliging.
-- Plak dit hele bestand in Supabase -> SQL Editor -> Run. Eén keer uitvoeren.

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
  unique (household_id, qr),
  -- een voorwerp kan alleen op een locatie van hetzelfde huishouden liggen
  foreign key (household_id, location_id) references public.locations (household_id, id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  email text not null check (email = lower(email) and char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  invited_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (household_id, email)
);

-- ===== Wie zit er in welk huishouden =====
create function public.is_member(h uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where household_id = h and user_id = auth.uid())
$$;

-- ===== Row Level Security: de database zelf bepaalt wie wat mag zien =====
alter table public.households  enable row level security;
alter table public.members     enable row level security;
alter table public.profiles    enable row level security;
alter table public.locations   enable row level security;
alter table public.items       enable row level security;
alter table public.invitations enable row level security;

create policy "eigen huishouden zien" on public.households for select to authenticated using (public.is_member(id));
create policy "eigen lidmaatschap zien" on public.members for select to authenticated using (user_id = auth.uid());
create policy "eigen profiel" on public.profiles for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "locaties van eigen huishouden" on public.locations for all to authenticated using (public.is_member(household_id)) with check (public.is_member(household_id));
create policy "voorwerpen van eigen huishouden" on public.items for all to authenticated using (public.is_member(household_id)) with check (public.is_member(household_id));
create policy "uitnodigingen zien" on public.invitations for select to authenticated using (public.is_member(household_id));
create policy "uitnodigen" on public.invitations for insert to authenticated with check (public.is_member(household_id) and invited_by = auth.uid());
create policy "uitnodiging intrekken" on public.invitations for delete to authenticated using (public.is_member(household_id));

-- ===== Nieuw account: eigen huishouden aanmaken =====
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare h uuid;
begin
  insert into public.households default values returning id into h;
  insert into public.members (household_id, user_id, role) values (h, new.id, 'owner');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===== Uitnodigingen accepteren (alleen voor ingelogde, bevestigde gebruikers) =====
create function public.accept_invites() returns void
language plpgsql security definer set search_path = public as $$
declare mail text := lower(auth.jwt() ->> 'email');
begin
  if auth.uid() is null or mail is null then return; end if;
  insert into public.members (household_id, user_id, role)
    select household_id, auth.uid(), 'member' from public.invitations where email = mail
    on conflict do nothing;
  delete from public.invitations where email = mail;
end $$;

-- ===== Eigen account definitief verwijderen =====
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'niet ingelogd'; end if;
  delete from auth.users where id = auth.uid();
  delete from public.households h where not exists (select 1 from public.members m where m.household_id = h.id);
end $$;

-- ===== Rechten: anonieme bezoekers mogen niets =====
revoke all on all tables in schema public from anon;
revoke execute on function public.is_member(uuid), public.accept_invites(), public.delete_my_account() from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.is_member(uuid), public.accept_invites(), public.delete_my_account() to authenticated;
