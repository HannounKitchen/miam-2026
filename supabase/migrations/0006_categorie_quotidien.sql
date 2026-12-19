-- Ajoute la catégorie « Quotidien » (plats de tous les jours).
-- Rejouable : ON CONFLICT (slug) DO NOTHING.
begin;

insert into public.categories (type, slug, name_fr, name_he, display_order) values
  ('course', 'quotidien', 'Quotidien', 'יומיומי', 5)
on conflict (slug) do nothing;

commit;
