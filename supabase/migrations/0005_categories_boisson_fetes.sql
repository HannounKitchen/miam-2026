-- Ajoute la catégorie « Boisson » et les fêtes juives manquantes.
-- Ces catégories s'affichent déjà sur le site (fêtes depuis une liste canonique) ;
-- les créer en base permet d'y rattacher des recettes plus tard depuis l'admin.
-- Sans risque : ON CONFLICT (slug) DO NOTHING, donc rejouable.

begin;

insert into public.categories (type, slug, name_fr, name_he, display_order) values
  ('course', 'boissons', 'Boissons', 'משקאות', 50)
on conflict (slug) do nothing;

insert into public.categories (type, slug, name_fr, name_he, display_order) values
  ('holiday', 'roch-hachana', 'Roch Hachana', 'ראש השנה', 10),
  ('holiday', 'yom-kippour',  'Yom Kippour',  'יום כיפור', 20),
  ('holiday', 'souccot',      'Souccot',      'סוכות',     30),
  ('holiday', 'hanouka',      'Hanouka',      'חנוכה',     40),
  ('holiday', 'pessah',       'Pessah',       'פסח',       60),
  ('holiday', 'chavouot',     'Chavouot',     'שבועות',    70),
  ('holiday', 'chabbat',      'Chabbat',      'שבת',       80)
on conflict (slug) do nothing;

commit;
