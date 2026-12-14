-- ============================================================================
-- Hannoun's Kitchen — Schéma initial de la base de données (Supabase / Postgres)
-- ----------------------------------------------------------------------------
-- Validé par Noam le 14 déc. 2026. Décisions appliquées :
--   • Bilingue FR + HE : colonnes _fr / _he (le français est la langue de référence).
--   • Ingrédients & étapes : stockés en JSONB (sections + lignes structurées),
--     avec le FR et le HE alignés ligne par ligne (name_fr/name_he…).
--   • Pas de classement casher (Parve/Viande/Lait abandonné).
--   • Nutrition réduite : calories + protéines seulement.
--   • SEO : on garde l'ancien identifiant/URL WordPress pour les redirections 301.
--
-- À LANCER UNE SEULE FOIS, dans Supabase → SQL Editor (voir la notice fournie).
-- Rien ici ne touche à tes recettes : ça crée des tables VIDES.
-- ============================================================================

create extension if not exists pgcrypto;  -- fournit gen_random_uuid()

-- ----------------------------------------------------------------------------
-- 0. Remise à zéro — SANS RISQUE : aucune recette n'est encore migrée.
--    Enlève aussi l'ébauche précédente (recettes / recette_categories) si elle
--    avait été lancée, pour que ce fichier s'installe proprement.
-- ----------------------------------------------------------------------------
drop table if exists public.recipe_notes      cascade;
drop table if exists public.shopping_items    cascade;
drop table if exists public.favorites         cascade;
drop table if exists public.recipe_categories cascade;
drop table if exists public.recette_categories cascade;  -- ancien nom (ébauche)
drop table if exists public.recipes           cascade;
drop table if exists public.recettes          cascade;   -- ancien nom (ébauche)
drop table if exists public.categories        cascade;
drop table if exists public.profiles          cascade;
drop type  if exists recipe_status     cascade;
drop type  if exists recipe_difficulty cascade;
drop type  if exists category_type     cascade;
drop type  if exists user_role         cascade;

-- ----------------------------------------------------------------------------
-- 1. Types énumérés (listes de valeurs autorisées)
-- ----------------------------------------------------------------------------
create type recipe_status     as enum ('published', 'private', 'draft', 'pending');  -- pending = proposée à modération
create type recipe_difficulty as enum ('facile', 'moyen', 'difficile');
create type category_type     as enum ('course', 'origin', 'holiday', 'other');      -- plat / origine / fête / divers
create type user_role         as enum ('member', 'admin', 'super_admin');            -- super_admin = Noam

-- ----------------------------------------------------------------------------
-- 2. Profils (prolongent les comptes gérés par Supabase Auth)
-- ----------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url   text,
  role         user_role    not null default 'member',
  lang_pref    text         not null default 'fr',       -- 'fr' ou 'he'
  created_at   timestamptz  not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. Catégories (type de plat, origine, fête) + table de liaison
-- ----------------------------------------------------------------------------
create table public.categories (
  id             uuid primary key default gen_random_uuid(),
  type           category_type not null,
  slug           text not null unique,
  name_fr        text not null,
  name_he        text,
  description_fr text,
  description_he text,
  icon           text,
  display_order  int  not null default 0
);

-- ----------------------------------------------------------------------------
-- 4. Recettes — la table centrale
-- ----------------------------------------------------------------------------
create table public.recipes (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  status          recipe_status not null default 'draft',
  author_id       uuid references public.profiles (id) on delete set null,

  -- Mise en avant (slider de l'accueil)
  is_featured     boolean not null default false,
  featured_order  int,

  -- Informations
  prep_time_min   int,          -- temps normalisés en minutes (conversion h→min à la migration)
  cook_time_min   int,
  rest_time_min   int,
  servings        int,
  difficulty      recipe_difficulty,
  calories        int,          -- estimé automatiquement, par portion
  protein         int,          -- estimé automatiquement, par portion

  -- Textes bilingues (FR = référence, HE = traduction validée)
  title_fr        text not null,
  title_he        text,
  subtitle_fr     text,
  subtitle_he     text,
  description_fr  text,
  description_he  text,
  tip_fr          text,         -- astuce du chef
  tip_he          text,
  keywords_fr     text,         -- SEO
  keywords_he     text,

  -- Contenu structuré (voir la forme attendue plus bas)
  ingredients     jsonb not null default '[]'::jsonb,
  steps           jsonb not null default '[]'::jsonb,
  nutrition       jsonb,        -- réservé si besoin un jour ; V1 utilise calories/protein

  -- Médias
  cover_image     text,         -- photo principale (chemin Supabase Storage)
  gallery         jsonb not null default '[]'::jsonb,

  -- Statistiques & migration
  view_count      int not null default 0,
  legacy_id       int,          -- ancien ID du post WordPress
  legacy_url      text,         -- ancienne URL (pour redirection 301 — SEO)

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  published_at    timestamptz
);

-- Forme attendue du JSONB (pour mémoire) :
--   ingredients = [
--     { "section_fr": "Pour la crème", "section_he": "לקרם",
--       "items": [ { "quantity": "2", "unit": "c. à s.",
--                    "name_fr": "sucre", "name_he": "סוכר",
--                    "notes_fr": "", "notes_he": "" } ] }
--   ]
--   steps = [
--     { "section_fr": "", "section_he": "",
--       "items": [ { "title_fr": "", "title_he": "",
--                    "text_fr": "Mélanger…", "text_he": "לערבב…", "image": "" } ] }
--   ]

create table public.recipe_categories (
  recipe_id   uuid not null references public.recipes (id)    on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (recipe_id, category_id)
);

-- ----------------------------------------------------------------------------
-- 5. Fonctionnalités des comptes connectés
-- ----------------------------------------------------------------------------
create table public.favorites (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  recipe_id  uuid not null references public.recipes (id)  on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

create table public.shopping_items (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  name       text not null,
  quantity   text,
  unit       text,
  category   text,                          -- rayon (Fruits & légumes, Épicerie…)
  is_checked boolean not null default false,
  recipe_id  uuid references public.recipes (id) on delete set null,  -- recette d'origine (facultatif)
  created_at timestamptz not null default now()
);

create table public.recipe_notes (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  recipe_id  uuid not null references public.recipes (id)  on delete cascade,
  body       text,
  updated_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

-- ----------------------------------------------------------------------------
-- 6. Index (pour que les recherches fréquentes restent rapides)
-- ----------------------------------------------------------------------------
create index recipes_status_idx        on public.recipes (status);
create index recipes_featured_idx      on public.recipes (is_featured, featured_order);
create index recipes_author_idx        on public.recipes (author_id);
create index recipes_legacy_idx        on public.recipes (legacy_id);
create index recipes_published_idx     on public.recipes (published_at desc);
create index recipe_categories_cat_idx on public.recipe_categories (category_id);
create index favorites_user_idx        on public.favorites (user_id);
create index shopping_items_user_idx   on public.shopping_items (user_id);
create index categories_type_idx       on public.categories (type, display_order);

-- ----------------------------------------------------------------------------
-- 7. Automatismes (triggers)
-- ----------------------------------------------------------------------------
-- 7a. Tient updated_at à jour à chaque modification d'une recette.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger recipes_set_updated_at
  before update on public.recipes
  for each row execute function public.set_updated_at();

-- 7b. Crée automatiquement un profil quand un compte Supabase est créé.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 8. Sécurité au niveau des lignes (RLS) — qui a le droit de voir/modifier quoi
-- ----------------------------------------------------------------------------
-- Petite fonction utilitaire : l'utilisateur courant est-il admin ?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'super_admin')
  );
$$;

alter table public.profiles          enable row level security;
alter table public.categories        enable row level security;
alter table public.recipes           enable row level security;
alter table public.recipe_categories enable row level security;
alter table public.favorites         enable row level security;
alter table public.shopping_items    enable row level security;
alter table public.recipe_notes      enable row level security;

-- --- Profils : lisibles par tous (noms affichés), modifiables par soi-même ---
create policy profiles_select_all on public.profiles for select using (true);
create policy profiles_update_own on public.profiles for update using (auth.uid() = id);

-- --- Catégories : lisibles par tous, modifiables par les admins ---
create policy categories_select_all  on public.categories for select using (true);
create policy categories_admin_write on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

-- --- Recettes : publiées visibles par tous ; les siennes toujours visibles ---
create policy recipes_select_published on public.recipes for select using (status = 'published');
create policy recipes_select_own       on public.recipes for select using (auth.uid() = author_id);
create policy recipes_select_admin     on public.recipes for select using (public.is_admin());
create policy recipes_insert_own       on public.recipes for insert with check (auth.uid() = author_id);
create policy recipes_update_own       on public.recipes for update using (auth.uid() = author_id or public.is_admin());
create policy recipes_delete_own       on public.recipes for delete using (auth.uid() = author_id or public.is_admin());

-- --- Liaison recette↔catégorie : lisible par tous ; écrite par l'auteur ou un admin ---
create policy recipe_categories_select_all on public.recipe_categories for select using (true);
create policy recipe_categories_write on public.recipe_categories for all
  using (
    public.is_admin() or exists (
      select 1 from public.recipes r where r.id = recipe_id and r.author_id = auth.uid()
    )
  )
  with check (
    public.is_admin() or exists (
      select 1 from public.recipes r where r.id = recipe_id and r.author_id = auth.uid()
    )
  );

-- --- Favoris / liste de courses / notes : strictement privés à chaque utilisateur ---
create policy favorites_own      on public.favorites      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy shopping_items_own on public.shopping_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy recipe_notes_own   on public.recipe_notes   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 9. Autorisations d'accès aux tables (GRANT) — en plus de la RLS ci-dessus.
--    La RLS filtre les LIGNES ; les GRANT autorisent l'ACCÈS aux tables.
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.recipes           to anon, authenticated;
grant select on public.categories        to anon, authenticated;
grant select on public.recipe_categories to anon, authenticated;
grant select on public.profiles          to anon, authenticated;
grant insert, update, delete on public.recipes           to authenticated;
grant insert, update, delete on public.recipe_categories to authenticated;
grant insert, update, delete on public.categories        to authenticated;
grant update                 on public.profiles          to authenticated;
grant select, insert, update, delete on public.favorites      to authenticated;
grant select, insert, update, delete on public.shopping_items to authenticated;
grant select, insert, update, delete on public.recipe_notes   to authenticated;

-- ============================================================================
-- Fin du schéma initial. Prochaine étape : migrer les 127 recettes (Phase 4).
-- ============================================================================
