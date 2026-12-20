-- Autres orthographes d'une recette (recherche uniquement, jamais affichées sur la recette)
-- Texte libre : termes séparés par des virgules.
alter table public.recipes add column if not exists search_aliases text;
