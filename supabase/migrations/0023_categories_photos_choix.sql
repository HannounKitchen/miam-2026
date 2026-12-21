-- 0023 — Photos de couverture choisies par Noam (remplace celles du 0022). Relançable sans risque.
update public.categories c
   set cover_image = r.cover_image
  from (values
    ('plats','boeuf-a-la-japonaise'),
    ('pains-patisseries','tarte-aux-citrons'),
    ('sauces','sauce-dipping-nems-et-spring-rolls-rouleaux-de-printemps'),
    ('entrees','houmous'),
    ('quotidien','puree-maison'),
    ('pessah','tfina-aux-epinards')
  ) as v(cat, slug)
  join public.recipes r on r.slug = v.slug
 where c.slug = v.cat;
