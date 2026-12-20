-- ============================================================================
-- Hannoun's Kitchen — 0010 : garder TOUT l'historique des statistiques + période « Tout »
-- À lancer dans Supabase → SQL Editor (Run). Rejouable sans risque.
--  1. Supprime l'effacement automatique des données de plus de 13 mois.
--  2. admin_stats(0) = tout l'historique depuis la création du site.
-- ============================================================================

begin;

create or replace function public.track_hit(
  p_id uuid, p_visitor text, p_session text, p_path text, p_recipe text,
  p_lang text, p_device text, p_source text, p_logged boolean
) returns void language plpgsql security definer set search_path = public as $$
begin
  if length(coalesce(p_visitor, '')) not between 8 and 64 or length(coalesce(p_session, '')) not between 8 and 64
     or length(coalesce(p_path, '')) not between 1 and 300 then
    return;
  end if;
  insert into public.page_views (id, visitor, session, path, recipe_slug, lang, device, source, logged_in)
  values (p_id, p_visitor, p_session, left(p_path, 300), left(p_recipe, 200),
          left(p_lang, 5), left(p_device, 10), left(p_source, 40), coalesce(p_logged, false))
  on conflict (id) do nothing;
end $$;

-- Écriture : temps passé sur la page (en secondes, plafonné à 30 min, modifiable 1 jour)
create or replace function public.admin_stats(p_days integer default 30)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  since timestamptz := case when coalesce(p_days, 0) <= 0 then '2000-01-01'::timestamptz
                            else now() - make_interval(days => least(p_days, 36500)) end;   -- 0 = tout l'historique
  out jsonb;
begin
  if not public.is_admin() then
    raise exception 'réservé aux administrateurs';
  end if;

  with v as (select * from public.page_views where created_at >= since),
       sess as (select session, count(*) as pages, sum(duration_s) as secs from v group by session)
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
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'views', views, 'visitors', visitors) order by d), '[]'::jsonb)
               from (select (created_at at time zone 'Europe/Paris')::date as d, count(*) as views, count(distinct visitor) as visitors
                       from v group by 1) t),
    'top_recipes', (select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'title', title, 'views', n) order by n desc), '[]'::jsonb)
               from (select v.recipe_slug as slug, r.title_fr as title, count(*) as n
                       from v left join public.recipes r on r.slug = v.recipe_slug
                      where v.recipe_slug is not null group by 1, 2 order by n desc limit 8) t),
    'top_favs', (select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'title', title, 'n', n) order by n desc), '[]'::jsonb)
               from (select r.slug, r.title_fr as title, count(*) as n
                       from public.favorites f join public.recipes r on r.id = f.recipe_id
                      group by 1, 2 order by n desc limit 8) t),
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

revoke all on function public.track_hit(uuid, text, text, text, text, text, text, text, boolean) from public;
grant execute on function public.track_hit(uuid, text, text, text, text, text, text, text, boolean) to anon, authenticated;

revoke all on function public.admin_stats(integer) from public;
grant execute on function public.admin_stats(integer) to authenticated;

commit;
