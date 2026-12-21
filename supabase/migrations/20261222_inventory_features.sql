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
