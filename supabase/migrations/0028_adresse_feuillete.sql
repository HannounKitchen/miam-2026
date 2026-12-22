-- 0028 — La recette « Feuilleté à la viande » avait une adresse mal encodée (page introuvable).
update public.recipes set slug = 'feuillete-a-la-viande' where slug like '%feuillete-a-la-viande';

-- Doit afficher : feuillete-a-la-viande
select slug from public.recipes where slug like '%feuillete-a-la-viande';
