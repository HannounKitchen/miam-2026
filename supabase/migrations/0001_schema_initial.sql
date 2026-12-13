-- =====================================================================
-- Hannoun's Kitchen 2026 — Modèle de données initial
-- Trois tables : recettes, categories, recette_categories (liaison)
-- Bilingue FR/HE (colonnes _he remplies par IA à la demande, phase 6)
-- À exécuter dans Supabase : SQL Editor → coller → Run
-- =====================================================================

-- ---------------------------------------------------------------------
-- Table : recettes (le tiroir principal, une ligne par recette)
-- ---------------------------------------------------------------------
create table if not exists public.recettes (
  id                 uuid primary key default gen_random_uuid(),

  -- Identité / publication
  slug               text not null unique,                 -- adresse web, ex. "poulet-au-citron"
  statut             text not null default 'brouillon'
                       check (statut in ('brouillon', 'publié')),
  en_avant           boolean not null default false,       -- apparaît dans le slider d'accueil
  ordre_avant        int,                                  -- ordre dans le slider

  -- Textes (français principal + hébreu secondaire)
  titre_fr           text not null,
  titre_he           text,
  description_fr     text,
  description_he     text,
  note_fr            text,                                 -- astuce / note du chef
  note_he            text,

  -- Contenu structuré en sections : [{ "section": "...", "items": ["...", "..."] }]
  ingredients_fr     jsonb not null default '[]'::jsonb,
  ingredients_he     jsonb,
  etapes_fr          jsonb not null default '[]'::jsonb,
  etapes_he          jsonb,

  -- Métadonnées de la recette
  portions           int,
  temps_prep_min     int,
  temps_cuisson_min  int,
  temps_repos_min    int,
  difficulte         text,                                 -- ex. "facile", "moyen", "difficile"

  -- Médias
  image              text,                                 -- photo principale (chemin Supabase Storage)
  galerie            jsonb not null default '[]'::jsonb,   -- photos supplémentaires (chemins)
  video_url          text,

  -- SEO / migration
  ancienne_url       text,                                 -- ancienne adresse WordPress (redirection 301)
  source             text,

  -- Horodatage
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  publie_le          timestamptz
);

create index if not exists recettes_statut_idx     on public.recettes (statut);
create index if not exists recettes_en_avant_idx   on public.recettes (en_avant);
create index if not exists recettes_publie_le_idx  on public.recettes (publie_le desc);

-- ---------------------------------------------------------------------
-- Table : categories (étiquettes : type de plat, cuisine, méthode, badge)
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id        uuid primary key default gen_random_uuid(),
  type      text not null
              check (type in ('plat', 'cuisine', 'methode', 'badge')),
  slug      text not null,
  nom_fr    text not null,
  nom_he    text,
  unique (type, slug)
);

create index if not exists categories_type_idx on public.categories (type);

-- ---------------------------------------------------------------------
-- Table : recette_categories (quelle recette porte quelle étiquette)
-- ---------------------------------------------------------------------
create table if not exists public.recette_categories (
  recette_id    uuid not null references public.recettes (id)   on delete cascade,
  categorie_id  uuid not null references public.categories (id) on delete cascade,
  primary key (recette_id, categorie_id)
);

create index if not exists recette_categories_categorie_idx on public.recette_categories (categorie_id);

-- ---------------------------------------------------------------------
-- Mise à jour automatique de updated_at à chaque modification
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists recettes_touch_updated_at on public.recettes;
create trigger recettes_touch_updated_at
  before update on public.recettes
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Sécurité (RLS) : lecture publique du contenu publié uniquement.
-- Les écritures (admin) passeront plus tard par un accès privilégié.
-- ---------------------------------------------------------------------
alter table public.recettes           enable row level security;
alter table public.categories         enable row level security;
alter table public.recette_categories enable row level security;

-- Recettes : tout le monde peut lire les recettes publiées
drop policy if exists "Lecture publique des recettes publiées" on public.recettes;
create policy "Lecture publique des recettes publiées"
  on public.recettes for select
  using (statut = 'publié');

-- Catégories : lecture publique
drop policy if exists "Lecture publique des catégories" on public.categories;
create policy "Lecture publique des catégories"
  on public.categories for select
  using (true);

-- Liaisons : lecture publique
drop policy if exists "Lecture publique des liaisons" on public.recette_categories;
create policy "Lecture publique des liaisons"
  on public.recette_categories for select
  using (true);
