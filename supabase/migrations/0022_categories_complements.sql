-- ============================================================================
-- 0022 — Compléments de catégories, origines et fêtes + photos de couverture
-- Ajouts uniquement (rien n'est retiré sauf 3 étiquettes sans sens, listées au point 3).
-- À lancer UNE FOIS dans Supabase (SQL Editor → New query → Run). Relançable sans risque.
-- ============================================================================

-- 1. Colonne photo de couverture des catégories et fêtes
alter table public.categories add column if not exists cover_image text;

-- 2. Étiquettes ajoutées (111)
with m(slug, cat) as (values
  ('soupe-potage-pekinois','entrees'),
  ('bouillon-de-poulet','entrees'),
  ('bouillon-de-poisson','entrees'),
  ('knaidlach','entrees'),
  ('boulettes-frites','entrees'),
  ('briques-a-la-viande','entrees'),
  ('arays','entrees'),
  ('quiche','entrees'),
  ('%d7%9e%d7%90%d7%a4%d7%94-%d7%91%d7%a9%d7%a8-feuillete-a-la-viande','entrees'),
  ('empanadas','entrees'),
  ('pate-brisee-2','pains-patisseries'),
  ('praline','pains-patisseries'),
  ('anchoiade-2','sauces'),
  ('tarama','sauces'),
  ('houmous','sauces'),
  ('marmouma','sauces'),
  ('harosset','sauces'),
  ('pates-bolognaise','quotidien'),
  ('pates-aux-anchois','quotidien'),
  ('omelette-aux-champignons-et-aux-patates','quotidien'),
  ('puree-maison','quotidien'),
  ('poelee-de-legumes','quotidien'),
  ('legumes-au-four','quotidien'),
  ('saumon-puree','quotidien'),
  ('saumon-saute','quotidien'),
  ('saumon-au-fenouil','quotidien'),
  ('viande-hachee-a-la-tomate-et-aux-courgettes','quotidien'),
  ('poulet-au-curry','quotidien'),
  ('poulet-de-chabbat','quotidien'),
  ('soupe-de-tomates','quotidien'),
  ('soupe-poireaux-chou-fleur','quotidien'),
  ('soupe-de-butternut','quotidien'),
  ('soupe-a-loignon','quotidien'),
  ('smashed-potatoes','quotidien'),
  ('plat-de-poisson','quotidien'),
  ('salade-de-tomates-fraiches','quotidien'),
  ('coleslaw','quotidien'),
  ('taboule','quotidien'),
  ('houmous','quotidien'),
  ('crepes-2','quotidien'),
  ('quiche','quotidien'),
  ('praline','francaise'),
  ('gateau-au-fromage-blanc','francaise'),
  ('praline','professionnelle'),
  ('hareng','ashkenaze'),
  ('pate-de-poisson','ashkenaze'),
  ('langue-de-boeuf','ashkenaze'),
  ('gateau-au-fromage-blanc','ashkenaze'),
  ('boulettes-frites','sefarade'),
  ('poivrons-frits','sefarade'),
  ('marmouma','sefarade'),
  ('salade-poivrons-et-aubergines','sefarade'),
  ('salade-de-poivrons','moyen-orient'),
  ('saumon-au-fenouil','asiatique'),
  ('saumon-marine-a-la-sauce-soja','asiatique'),
  ('chou-a-la-sauce-soja','asiatique'),
  ('soupe-de-butternut','roch-hachana'),
  ('soupe-poireaux-chou-fleur','roch-hachana'),
  ('gateau-aux-pommes','roch-hachana'),
  ('tarte-aux-pommes','roch-hachana'),
  ('makroud','roch-hachana'),
  ('bouillon-de-poisson','roch-hachana'),
  ('couscous','roch-hachana'),
  ('strudel','roch-hachana'),
  ('bouillon-de-poulet','yom-kippour'),
  ('knaidlach','yom-kippour'),
  ('poulet-au-citron','yom-kippour'),
  ('strudel','souccot'),
  ('soupe-de-butternut','souccot'),
  ('gateau-aux-pommes','souccot'),
  ('beignets','hanouka'),
  ('beignets-de-hannouka','hanouka'),
  ('kaaks','pourim'),
  ('harosset','pessah'),
  ('knaidlach','pessah'),
  ('boulettes-de-boeuf-et-de-courgettes','pessah'),
  ('mousse-au-chocolat','pessah'),
  ('puree-maison','pessah'),
  ('legumes-au-four','pessah'),
  ('gateau-au-fromage-blanc','chavouot'),
  ('quiche','chavouot'),
  ('appareil-a-quiche','chavouot'),
  ('crepes-2','chavouot'),
  ('pizza-2','chavouot'),
  ('soupe-poireaux-chou-fleur','chavouot'),
  ('soupe-de-butternut','chavouot'),
  ('tiramisu','chavouot'),
  ('cremes-brulees','chavouot'),
  ('salade-de-tomates-fraiches','chavouot'),
  ('raviolis','chavouot'),
  ('flan-aux-oeufs','chavouot'),
  ('maritozzo','chavouot'),
  ('hallots','chabbat'),
  ('poulet-de-chabbat','chabbat'),
  ('poulet-au-citron','chabbat'),
  ('couscous','chabbat'),
  ('tfina-aux-cardes','chabbat'),
  ('tfina-aux-epinards','chabbat'),
  ('viande-mijotee-aux-oignons','chabbat'),
  ('roti','chabbat'),
  ('bouillon-de-poulet','chabbat'),
  ('marmouma','chabbat'),
  ('houmous','chabbat'),
  ('tarama','chabbat'),
  ('salade-cuite-makbouba','chabbat'),
  ('salade-de-poivrons','chabbat'),
  ('salade-poivrons-et-aubergines','chabbat'),
  ('poivrons-frits','chabbat'),
  ('legumes-au-four','chabbat'),
  ('gateau-au-chocolat','chabbat'),
  ('marbre','chabbat')
)
insert into public.recipe_categories (recipe_id, category_id)
select r.id, c.id
  from m
  join public.recipes r    on r.slug = m.slug
  join public.categories c on c.slug = m.cat
on conflict do nothing;

-- 3. Étiquettes qui n'avaient pas de sens (3)
delete from public.recipe_categories rc using public.recipes r, public.categories c
 where rc.recipe_id = r.id and rc.category_id = c.id
   and (r.slug, c.slug) in (
  ('tarte-au-citron-pas-meringuee','moyen-orient'),
  ('soupe-poireaux-chou-fleur','sauces'),
  ('pate-brisee-2','plats')
);

-- 4. Photo de couverture = la recette la plus emblématique de chaque catégorie et fête
update public.categories c
   set cover_image = r.cover_image
  from (values
  ('ashkenaze','knaidlach'),
  ('asiatique','nems-a-la-vietnamienne'),
  ('autre','maritozzo'),
  ('chabbat','hallots'),
  ('chavouot','tiramisu'),
  ('entrees','houmous'),
  ('francaise','boeuf-bourguignon'),
  ('hanouka','beignets-de-hannouka'),
  ('moyen-orient','arays'),
  ('pains-patisseries','fraisier'),
  ('pessah','boulettes-de-boeuf-et-de-courgettes'),
  ('plats','poulet-au-citron'),
  ('pourim','cigare'),
  ('professionnelle','paris-brest'),
  ('quotidien','pates-bolognaise'),
  ('roch-hachana','tarte-aux-pommes'),
  ('sauces','tarama'),
  ('sefarade','couscous'),
  ('souccot','strudel'),
  ('yom-kippour','bouillon-de-poulet')
  ) as v(cat, slug)
  join public.recipes r on r.slug = v.slug
 where c.slug = v.cat;
