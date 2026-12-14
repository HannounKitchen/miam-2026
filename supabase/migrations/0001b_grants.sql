-- ============================================================================
-- Hannoun's Kitchen — Autorisations d'accès aux tables (GRANT)
-- ----------------------------------------------------------------------------
-- La sécurité RLS filtre les LIGNES ; les GRANT autorisent l'ACCÈS aux tables.
-- Les deux sont nécessaires. À lancer dans Supabase → SQL Editor (Run).
-- Sans perte de données — relançable sans risque.
-- ============================================================================

grant usage on schema public to anon, authenticated;

-- Lecture publique (les lignes restent filtrées par RLS : seules les recettes
-- publiées sont réellement visibles par un visiteur non connecté).
grant select on public.recipes           to anon, authenticated;
grant select on public.categories        to anon, authenticated;
grant select on public.recipe_categories to anon, authenticated;
grant select on public.profiles          to anon, authenticated;

-- Écritures réservées aux comptes connectés (RLS restreint à soi / aux admins).
grant insert, update, delete on public.recipes           to authenticated;
grant insert, update, delete on public.recipe_categories to authenticated;
grant insert, update, delete on public.categories        to authenticated;
grant update                 on public.profiles          to authenticated;
grant select, insert, update, delete on public.favorites      to authenticated;
grant select, insert, update, delete on public.shopping_items to authenticated;
grant select, insert, update, delete on public.recipe_notes   to authenticated;
