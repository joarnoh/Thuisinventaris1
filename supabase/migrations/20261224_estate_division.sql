-- Thuisinventaris: boedelverdeling (na overlijden of scheiding).
-- Uitvoeren in Supabase -> SQL Editor. Bestaande gegevens blijven ongewijzigd; nogmaals uitvoeren kan geen kwaad.
begin;

create table if not exists public.estate_parties (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  -- verhouding: 1 en 1 is ieder de helft, 2 en 1 is twee derde en een derde
  share int not null default 1 check (share between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists estate_parties_household_idx on public.estate_parties (household_id);

-- Een voorwerp gaat naar hooguit één persoon. Geen rij betekent: nog niet verdeeld.
create table if not exists public.estate_allocations (
  item_id uuid primary key references public.items(id) on delete cascade,
  party_id uuid not null references public.estate_parties(id) on delete cascade
);
create index if not exists estate_allocations_party_idx on public.estate_allocations (party_id);

alter table public.estate_parties enable row level security;
alter table public.estate_allocations enable row level security;

drop policy if exists "verdeling: personen van eigen huishouden" on public.estate_parties;
create policy "verdeling: personen van eigen huishouden" on public.estate_parties
  for all to authenticated
  using (public.is_member(household_id)) with check (public.is_member(household_id));

-- Voorwerp en persoon moeten bij hetzelfde, eigen huishouden horen.
drop policy if exists "verdeling: toewijzingen van eigen huishouden" on public.estate_allocations;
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

notify pgrst, 'reload schema';
commit;
