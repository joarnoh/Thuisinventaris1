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
