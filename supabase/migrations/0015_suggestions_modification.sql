-- Suggestions de modification d'une recette, envoyées par les membres connectés.
-- L'admin les voit dans Administration → « À modérer » (filtre « Modifications »).
create table if not exists public.recipe_suggestions (
  id          uuid primary key default gen_random_uuid(),
  recipe_id   uuid not null references public.recipes (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 2000),
  status      text not null default 'pending' check (status in ('pending', 'done', 'rejected')),
  created_at  timestamptz not null default now(),
  handled_at  timestamptz,
  handled_by  uuid references public.profiles (id)
);
create index if not exists recipe_suggestions_status_idx on public.recipe_suggestions (status, created_at desc);

alter table public.recipe_suggestions enable row level security;

drop policy if exists sugg_insert_own on public.recipe_suggestions;
create policy sugg_insert_own on public.recipe_suggestions
  for insert with check (auth.uid() = user_id and status = 'pending');

drop policy if exists sugg_select on public.recipe_suggestions;
create policy sugg_select on public.recipe_suggestions
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists sugg_update_admin on public.recipe_suggestions;
create policy sugg_update_admin on public.recipe_suggestions
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists sugg_delete_admin on public.recipe_suggestions;
create policy sugg_delete_admin on public.recipe_suggestions
  for delete using (public.is_admin());
