-- ============================================================================
-- Recettes les plus vues / les plus appréciées (page Catégories)
-- Deux petites fonctions publiques qui ne renvoient que des totaux anonymes :
-- aucun accès aux tables page_views ni favorites n'est ouvert.
-- À lancer une fois dans l'éditeur SQL de Supabase.
-- ============================================================================

begin;

-- Recettes publiées les plus consultées (visiteurs distincts)
create or replace function public.top_viewed_recipes(p_limit int default 8)
returns table (slug text, n bigint)
language sql stable security definer set search_path = public
as $$
  select v.recipe_slug as slug, count(distinct v.visitor) as n
  from public.page_views v
  join public.recipes r on r.slug = v.recipe_slug and r.status = 'published'
  where v.recipe_slug is not null
  group by v.recipe_slug
  order by n desc, v.recipe_slug
  limit greatest(1, least(p_limit, 24));
$$;

-- Recettes publiées les plus ajoutées en favoris
create or replace function public.top_favorited_recipes(p_limit int default 8)
returns table (slug text, n bigint)
language sql stable security definer set search_path = public
as $$
  select r.slug, count(*) as n
  from public.favorites f
  join public.recipes r on r.id = f.recipe_id and r.status = 'published'
  group by r.slug
  order by n desc, r.slug
  limit greatest(1, least(p_limit, 24));
$$;

revoke all on function public.top_viewed_recipes(int), public.top_favorited_recipes(int) from public;
grant execute on function public.top_viewed_recipes(int), public.top_favorited_recipes(int) to anon, authenticated;

commit;
