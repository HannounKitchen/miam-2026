-- ============================================================================
-- Hannoun's Kitchen — 0012 : réglages du site (slider « À la une »)
-- À lancer dans Supabase → SQL Editor (Run).
-- Lecture publique (l'accueil et le menu affichent le texte d'affiche),
-- écriture réservée aux administrateurs.
-- ============================================================================
create table if not exists public.site_settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists site_settings_read on public.site_settings;
create policy site_settings_read on public.site_settings for select using (true);

drop policy if exists site_settings_admin on public.site_settings;
create policy site_settings_admin on public.site_settings for all
  using (public.is_admin()) with check (public.is_admin());

-- Valeur de départ : slider sur la catégorie Pourim
insert into public.site_settings (key, value)
values ('slider', '{"category":"pourim","label_fr":"Spécial Pourim","label_he":"מיוחד לפורים","count":12}'::jsonb)
on conflict (key) do nothing;

-- Droits d'accès (sans eux, la table reste invisible même avec les règles RLS)
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
