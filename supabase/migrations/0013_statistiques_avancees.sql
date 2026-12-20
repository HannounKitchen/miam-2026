-- ============================================================================
-- Hannoun's Kitchen — 0013 : statistiques avancées
-- • recherches des visiteurs (table search_queries, écriture seulement via track_search)
-- • admin_stats enrichi : comparaison avec la période précédente, heures et jours
--   d'affluence, recherches, ajouts en favori et en liste de courses
-- À lancer dans Supabase → SQL Editor (Run). Relançable sans risque.
-- ============================================================================
begin;

create table if not exists public.search_queries (
  id         uuid primary key default gen_random_uuid(),
  visitor    text not null,
  q          text not null,
  results    integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists search_queries_created_idx on public.search_queries (created_at);
alter table public.search_queries enable row level security;
-- aucune règle : personne ne lit ni n'écrit directement (uniquement via les fonctions ci-dessous)

create or replace function public.track_search(p_visitor text, p_q text, p_results integer)
returns void language plpgsql security definer set search_path = public as $$
declare qq text := left(lower(trim(coalesce(p_q, ''))), 80);
begin
  if length(coalesce(p_visitor, '')) not between 8 and 64 or length(qq) < 2 then
    return;
  end if;
  insert into public.search_queries (visitor, q, results)
  values (p_visitor, qq, greatest(coalesce(p_results, 0), 0));
end $$;

revoke all on function public.track_search(text, text, integer) from public;
grant execute on function public.track_search(text, text, integer) to anon, authenticated;

create or replace function public.admin_stats(p_days integer default 30)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d integer := least(coalesce(p_days, 0), 36500);
  since timestamptz := case when d <= 0 then '2000-01-01'::timestamptz else now() - make_interval(days => d) end;
  prev_since timestamptz := case when d <= 0 then null else now() - make_interval(days => 2 * d) end;
  out jsonb;
begin
  if not public.is_admin() then
    raise exception 'réservé aux administrateurs';
  end if;

  with v as (select * from public.page_views where created_at >= since),
       sess as (select session, count(*) as pages, sum(duration_s) as secs from v group by session),
       pv as (select * from public.page_views where prev_since is not null and created_at >= prev_since and created_at < since),
       psess as (select session, sum(duration_s) as secs from pv group by session)
  select jsonb_build_object(
    'views',              (select count(*) from v),
    'visitors',           (select count(distinct visitor) from v),
    'sessions',           (select count(*) from sess),
    'pages_per_session',  (select coalesce(round(avg(pages)::numeric, 1), 0) from sess),
    'avg_seconds',        (select coalesce(round(avg(secs))::int, 0) from sess where secs > 0),
    'logged_visitors',    (select count(distinct visitor) from v where logged_in),
    'returning_visitors', (select count(distinct visitor) from v
                            where visitor in (select visitor from public.page_views where created_at < since)),
    'signups_total',      (select count(*) from public.profiles),
    'signups_period',     (select count(*) from public.profiles where created_at >= since),
    'prev', case when prev_since is null then null else jsonb_build_object(
        'views',     (select count(*) from pv),
        'visitors',  (select count(distinct visitor) from pv),
        'sessions',  (select count(distinct session) from pv),
        'avg_seconds', (select coalesce(round(avg(secs))::int, 0) from psess where secs > 0),
        'signups',   (select count(*) from public.profiles where created_at >= prev_since and created_at < since)
      ) end,
    'hours', (select coalesce(jsonb_agg(jsonb_build_object('k', h, 'n', n) order by h), '[]'::jsonb)
               from (select extract(hour from created_at at time zone 'Europe/Paris')::int as h, count(*) as n from v group by 1) t),
    'dows',  (select coalesce(jsonb_agg(jsonb_build_object('k', w, 'n', n) order by w), '[]'::jsonb)
               from (select extract(isodow from created_at at time zone 'Europe/Paris')::int as w, count(*) as n from v group by 1) t),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('d', dd, 'views', views, 'visitors', visitors) order by dd), '[]'::jsonb)
               from (select (created_at at time zone 'Europe/Paris')::date as dd, count(*) as views, count(distinct visitor) as visitors
                       from v group by 1) t),
    'top_recipes', (select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'title', title, 'views', n) order by n desc), '[]'::jsonb)
               from (select v.recipe_slug as slug, r.title_fr as title, count(*) as n
                       from v left join public.recipes r on r.slug = v.recipe_slug
                      where v.recipe_slug is not null group by 1, 2 order by n desc limit 8) t),
    'top_favs', (select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'title', title, 'n', n) order by n desc), '[]'::jsonb)
               from (select r.slug, r.title_fr as title, count(*) as n
                       from public.favorites f join public.recipes r on r.id = f.recipe_id
                      where f.created_at >= since group by 1, 2 order by n desc limit 8) t),
    'favs_period', (select count(*) from public.favorites where created_at >= since),
    'top_shop', (select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'title', title, 'n', n) order by n desc), '[]'::jsonb)
               from (select r.slug, r.title_fr as title, count(distinct s.user_id) as n
                       from public.shopping_items s join public.recipes r on r.id = s.recipe_id
                      where s.created_at >= since group by 1, 2 order by n desc limit 8) t),
    'shop_period', (select count(distinct (user_id, recipe_id)) from public.shopping_items
                     where recipe_id is not null and created_at >= since),
    'searches_total', (select count(*) from public.search_queries where created_at >= since),
    'searches_empty', (select count(*) from public.search_queries where created_at >= since and results = 0),
    'top_searches', (select coalesce(jsonb_agg(jsonb_build_object('k', q, 'n', n, 'empty', empty) order by n desc), '[]'::jsonb)
               from (select q, count(*) as n, bool_and(results = 0) as empty
                       from public.search_queries where created_at >= since
                      group by q order by n desc limit 10) t),
    'sources', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb)
               from (select coalesce(source, 'Direct') as k, count(distinct session) as n
                       from v where source is not null group by 1) t),
    'langs',   (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb)
               from (select coalesce(lang, '?') as k, count(distinct visitor) as n from v group by 1) t),
    'devices', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb)
               from (select coalesce(device, '?') as k, count(distinct visitor) as n from v group by 1) t)
  ) into out;
  return out;
end $$;

revoke all on function public.admin_stats(integer) from public;
grant execute on function public.admin_stats(integer) to authenticated;

commit;
