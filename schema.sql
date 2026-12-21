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


-- ===== Uitbreiding inventarisfuncties =====
-- Thuisinventaris: eigenschappen, boek/productidentificatie en apparaat-handleidingen.
-- Uitvoeren in Supabase SQL Editor nadat de bestaande app-schema is geïnstalleerd.

alter table public.items
  add column if not exists description text,
  add column if not exists category text,
  add column if not exists brand text,
  add column if not exists model text,
  add column if not exists serial_number text,
  add column if not exists ean text,
  add column if not exists isbn text,
  add column if not exists author text,
  add column if not exists estimated_value numeric(12,2);

alter table public.items
  drop constraint if exists items_description_length_check,
  drop constraint if exists items_category_length_check,
  drop constraint if exists items_brand_length_check,
  drop constraint if exists items_model_length_check,
  drop constraint if exists items_serial_number_length_check,
  drop constraint if exists items_ean_length_check,
  drop constraint if exists items_isbn_length_check,
  drop constraint if exists items_author_length_check,
  drop constraint if exists items_estimated_value_check;

alter table public.items
  add constraint items_description_length_check check (description is null or char_length(description) <= 2000),
  add constraint items_category_length_check check (category is null or char_length(category) <= 120),
  add constraint items_brand_length_check check (brand is null or char_length(brand) <= 120),
  add constraint items_model_length_check check (model is null or char_length(model) <= 120),
  add constraint items_serial_number_length_check check (serial_number is null or char_length(serial_number) <= 120),
  add constraint items_ean_length_check check (ean is null or char_length(ean) <= 14),
  add constraint items_isbn_length_check check (isbn is null or char_length(isbn) <= 17),
  add constraint items_author_length_check check (author is null or char_length(author) <= 180),
  add constraint items_estimated_value_check check (estimated_value is null or estimated_value >= 0);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'items_household_id_id_key'
      and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_household_id_id_key unique (household_id, id);
  end if;
end $$;

create table if not exists public.manuals (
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
    on delete cascade
);

create index if not exists manuals_household_created_idx
  on public.manuals(household_id, created_at desc);

alter table public.manuals enable row level security;
drop policy if exists "handleidingen van eigen huishouden lezen" on public.manuals;
drop policy if exists "handleidingen toevoegen aan eigen huishouden" on public.manuals;
drop policy if exists "handleidingen verwijderen uit eigen huishouden" on public.manuals;

create policy "handleidingen van eigen huishouden lezen"
  on public.manuals for select to authenticated
  using (public.is_member(household_id));

create policy "handleidingen toevoegen aan eigen huishouden"
  on public.manuals for insert to authenticated
  with check (
    public.is_member(household_id)
    and uploaded_by = auth.uid()
  );

create policy "handleidingen verwijderen uit eigen huishouden"
  on public.manuals for delete to authenticated
  using (public.is_member(household_id));

grant select, insert, delete on public.manuals to authenticated;
revoke all on public.manuals from anon;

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

drop policy if exists "huishouden mag handleidingen lezen" on storage.objects;
drop policy if exists "huishouden mag handleidingen uploaden" on storage.objects;
drop policy if exists "huishouden mag eigen handleidingen verwijderen" on storage.objects;

create policy "huishouden mag handleidingen lezen"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'manuals'
    and exists (
      select 1 from public.members m
      where m.user_id = auth.uid()
        and m.household_id::text = (storage.foldername(name))[1]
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
    and exists (
      select 1 from public.members m
      where m.user_id = auth.uid()
        and m.household_id::text = (storage.foldername(name))[1]
    )
  );
