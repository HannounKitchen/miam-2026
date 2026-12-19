-- ============================================================================
-- Hannoun's Kitchen — 0007 : connexion, espace admin, modération, photos
-- À lancer dans Supabase → SQL Editor (Run). Rejouable sans risque.
--
-- Ce que ça fait :
--  1. Ferme 2 failles de la V1 du schéma :
--       - un membre pouvait se donner le rôle admin (profiles.role modifiable) ;
--       - un membre pouvait publier directement ses recettes.
--  2. Ajoute la modération (note de refus) et les catégories de favoris perso.
--  3. Crée le « bucket » de stockage des photos de recettes.
-- ============================================================================

begin;

-- ---------------------------------------------------------------------------
-- 1) Profils : un membre ne peut modifier QUE son nom / avatar / langue
-- ---------------------------------------------------------------------------
revoke update on public.profiles from authenticated;
grant  update (display_name, avatar_url, lang_pref) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- 2) Recettes : un membre ne publie jamais lui-même
--    (brouillon / privée / proposée à la modération seulement)
-- ---------------------------------------------------------------------------
alter table public.recipes add column if not exists moderation_note text;     -- motif de refus
alter table public.recipes add column if not exists moderated_at   timestamptz;
alter table public.recipes add column if not exists moderated_by   uuid references public.profiles (id) on delete set null;

create or replace function public.recipes_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;        -- SQL Editor / imports (pas d'utilisateur connecté) et admins : aucune restriction
  end if;

  if tg_op = 'INSERT' then
    new.author_id := auth.uid();
    new.is_featured := false;
    new.featured_order := null;
    new.published_at := null;
    new.moderation_note := null;
    if new.status not in ('draft', 'private', 'pending') then
      new.status := 'private';
    end if;
  else
    -- Mise à jour par l'auteur : ni publication, ni mise à la une, ni changement d'auteur
    new.author_id := old.author_id;
    new.is_featured := old.is_featured;
    new.featured_order := old.featured_order;
    new.published_at := old.published_at;
    new.moderation_note := old.moderation_note;
    new.moderated_at := old.moderated_at;
    new.moderated_by := old.moderated_by;
    if new.status = 'published' and old.status <> 'published' then
      new.status := old.status;                   -- refusé silencieusement
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists recipes_guard_trg on public.recipes;
create trigger recipes_guard_trg
  before insert or update on public.recipes
  for each row execute function public.recipes_guard();

-- ---------------------------------------------------------------------------
-- 3) Catégories de favoris personnelles
-- ---------------------------------------------------------------------------
create table if not exists public.fav_collections (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 30),
  created_at timestamptz not null default now()
);
create table if not exists public.fav_collection_items (
  collection_id uuid not null references public.fav_collections (id) on delete cascade,
  recipe_id     uuid not null references public.recipes (id)       on delete cascade,
  primary key (collection_id, recipe_id)
);
create index if not exists fav_collections_user_idx on public.fav_collections (user_id);

alter table public.fav_collections      enable row level security;
alter table public.fav_collection_items enable row level security;

drop policy if exists fav_collections_own on public.fav_collections;
create policy fav_collections_own on public.fav_collections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists fav_collection_items_own on public.fav_collection_items;
create policy fav_collection_items_own on public.fav_collection_items
  for all
  using (exists (select 1 from public.fav_collections c where c.id = collection_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.fav_collections c where c.id = collection_id and c.user_id = auth.uid()));

grant select, insert, update, delete on public.fav_collections      to authenticated;
grant select, insert, update, delete on public.fav_collection_items to authenticated;

-- ---------------------------------------------------------------------------
-- 4) Photos : bucket public en lecture, écriture dans son propre dossier
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recipe-photos', 'recipe-photos', true, 6291456, array['image/jpeg', 'image/webp', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "photos_read"   on storage.objects;
drop policy if exists "photos_insert" on storage.objects;
drop policy if exists "photos_delete" on storage.objects;

create policy "photos_read" on storage.objects for select
  using (bucket_id = 'recipe-photos');
create policy "photos_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'recipe-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'recipe-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

commit;
