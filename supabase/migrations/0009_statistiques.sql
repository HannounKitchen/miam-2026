-- ============================================================================
-- Hannoun's Kitchen — 0009 : statistiques du site (compteur d'audience maison)
-- À lancer dans Supabase → SQL Editor (Run). Rejouable sans risque.
--
-- Ce que ça fait :
--  1. Crée la table `page_views` (une ligne par page ouverte : visiteur anonyme,
--     page, langue, appareil, provenance, durée). Aucune adresse IP, aucun nom,
--     aucun e-mail n'y est stocké.
--  2. Personne ne peut lire ni écrire directement dans cette table. Les visiteurs
--     passent par 2 fonctions d'écriture seulement ; les admins lisent les chiffres
--     agrégés via `admin_stats`.
--  3. Les lignes de plus de 13 mois sont effacées automatiquement.
-- ============================================================================

begin;

create table if not exists public.page_views (
  id          uuid primary key,
  created_at  timestamptz not null default now(),
  visitor     text not null,          -- identifiant anonyme aléatoire (cookie propre au site)
  session     text not null,          -- identifiant de visite (un onglet / une venue)
  path        text not null,
  recipe_slug text,
  lang        text,
  device      text,                   -- mobile | desktop
  source      text,                   -- Google, WhatsApp, Direct…  (première page de la visite)
  logged_in   boolean not null default false,
  duration_s  integer not null default 0
);
create index if not exists page_views_created_idx on public.page_views (created_at);
create index if not exists page_views_visitor_idx on public.page_views (visitor);
create index if not exists page_views_recipe_idx  on public.page_views (recipe_slug) where recipe_slug is not null;

alter table public.page_views enable row level security;   -- aucune politique = aucun accès direct
revoke all on public.page_views from anon, authenticated;

-- Écriture : une page ouverte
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
  if random() < 0.01 then
    delete from public.page_views where created_at < now() - interval '13 months';
  end if;
end $$;

-- Écriture : temps passé sur la page (en secondes, plafonné à 30 min, modifiable 1 jour)
create or replace function public.track_leave(p_id uuid, p_secs integer)
returns void language sql security definer set search_path = public as $$
  update public.page_views
     set duration_s = least(greatest(coalesce(p_secs, 0), 0), 1800)
   where id = p_id and created_at > now() - interval '1 day';
$$;

revoke all on function public.track_hit(uuid, text, text, text, text, text, text, text, boolean) from public;
revoke all on function public.track_leave(uuid, integer) from public;
grant execute on function public.track_hit(uuid, text, text, text, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.track_leave(uuid, integer) to anon, authenticated;

-- Lecture : chiffres agrégés, réservés aux admins
create or replace function public.admin_stats(p_days integer default 30)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  since timestamptz := now() - make_interval(days => greatest(least(p_days, 365), 1));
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

revoke all on function public.admin_stats(integer) from public;
grant execute on function public.admin_stats(integer) to authenticated;

commit;
