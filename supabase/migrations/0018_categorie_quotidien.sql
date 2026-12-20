-- Catégorie « Quotidien » → « Recettes du quotidien »
update public.categories
set name_fr = 'Recettes du quotidien',
    name_he = 'מתכונים יומיומיים'
where slug = 'quotidien';
