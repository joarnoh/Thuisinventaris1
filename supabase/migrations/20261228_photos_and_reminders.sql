-- Foto's, bonnen, garantie, prullenbak, boodschappenlijst en meldingen.
-- Voer dit bestand één keer uit in Supabase -> SQL Editor. Nog een keer uitvoeren kan geen kwaad.
-- Vooraf nodig: 20261225_boxes_and_chat.sql.
begin;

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

-- ===== Uitnodiging accepteren: de boodschappenlijst verhuist nu ook mee =====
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

-- ===== Dagelijkse herinnering =====
-- Vraagt de functie push elke ochtend om 8 uur (UTC) de herinneringen te versturen.
-- Gebruik je een ander Supabase-project? Pas dan het adres aan.
do $do$
begin
  create extension if not exists pg_cron;
  create extension if not exists pg_net;
  perform cron.schedule('thuisinventaris-herinneringen', '0 8 * * *', $job$
    select net.http_post(
      url := 'https://xdkuazbgdusguhutgiro.supabase.co/functions/v1/push',
      body := '{"action":"reminders"}'::jsonb
    )
  $job$);
exception when others then
  raise notice 'De dagelijkse herinnering kon niet worden ingepland: %', sqlerrm;
end $do$;

commit;

-- De API direct laten weten dat er nieuwe kolommen en tabellen zijn.
notify pgrst, 'reload schema';
