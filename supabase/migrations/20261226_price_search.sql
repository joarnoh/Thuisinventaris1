-- Waarde zoeken: bewaart zoekresultaten 30 dagen en telt zoekopdrachten per persoon per dag.
-- Alleen de serverfunctie price-search (service_role) mag hierbij. Veilig om vaker uit te voeren.
begin;

create table if not exists public.price_cache (
  key text primary key,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.price_usage (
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

commit;
