-- 0027 — Images de l'ancien site copiées dans le nouveau (public/img/recettes).
-- Les 4 images déjà introuvables (erreur 404) sont simplement retirées des étapes.
do $$
declare p record;
begin
  for p in select * from (values
    ('https://miam.hannoun.net/wp-content/uploads/2025/05/PHOTO-2026-03-18-22-11-18-1.jpg', '/img/recettes/2025-05-photo-2026-03-18-22-11-18-1.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-131014-min-min-2.png', ''),
    ('https://miam.hannoun.net/wp-content/uploads/2025/05/PHOTO-2026-03-19-20-42-49.jpg', '/img/recettes/2025-05-photo-2026-03-19-20-42-49.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-194458-min-1.png', '/img/recettes/2023-09-retouchee-194458-min-1.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-162339-min-1.png', ''),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-12-min-min.png', '/img/recettes/2023-09-retouchee-12-min-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2024/10/RETOUCHEE-09054-min.png', '/img/recettes/2024-10-retouchee-09054-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2024/10/RETOUCHEE-09245-min.png', '/img/recettes/2024-10-retouchee-09245-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2024/10/RETOUCHEE-09335-min.png', '/img/recettes/2024-10-retouchee-09335-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2024/10/RETOUCHEE-09502-min.png', '/img/recettes/2024-10-retouchee-09502-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2024/10/RETOUCHEE-09553-min.png', '/img/recettes/2024-10-retouchee-09553-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/IMG_20230810_193357.jpg', ''),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-0090-min.png', '/img/recettes/2023-08-retouchee-0090-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-0111-min.png', '/img/recettes/2023-08-retouchee-0111-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-0118-min.png', '/img/recettes/2023-08-retouchee-0118-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-0119-min.png', '/img/recettes/2023-08-retouchee-0119-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-0121-min.png', '/img/recettes/2023-08-retouchee-0121-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-0261-min.png', '/img/recettes/2023-08-retouchee-0261-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-0264-min.png', '/img/recettes/2023-08-retouchee-0264-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-0279-min.png', '/img/recettes/2023-08-retouchee-0279-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-0436-min.png', '/img/recettes/2023-08-retouchee-0436-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-0438-min.png', '/img/recettes/2023-08-retouchee-0438-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-0132-min.png', '/img/recettes/2023-09-retouchee-0132-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-0141-min.png', '/img/recettes/2023-09-retouchee-0141-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-0155-min.png', '/img/recettes/2023-09-retouchee-0155-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-0159-min.png', '/img/recettes/2023-09-retouchee-0159-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-0358-min.png', '/img/recettes/2023-09-retouchee-0358-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-1482-min.png', '/img/recettes/2023-09-retouchee-1482-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-2349-min.png', '/img/recettes/2023-09-retouchee-2349-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/10/RETOUCHEE-0292-min.png', '/img/recettes/2023-10-retouchee-0292-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2024/05/RETOUCHEE-1623-min.png', '/img/recettes/2024-05-retouchee-1623-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2024/06/RETOUCHEE-1943-min.png', '/img/recettes/2024-06-retouchee-1943-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2024/06/RETOUCHEE-2935-min.png', '/img/recettes/2024-06-retouchee-2935-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/RETOUCHEE-233139-3.png', ''),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-11-min.png', '/img/recettes/2023-09-retouchee-11-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/08/IMG_0825-scaled.jpg', '/img/recettes/2023-08-img-0825-scaled.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/RETOUCHEE-6-min.png', '/img/recettes/2023-09-retouchee-6-min.jpg'),
    ('https://miam.hannoun.net/wp-content/uploads/2023/09/telechargement.jpeg', '/img/recettes/2023-09-telechargement.jpg')
  ) as t(old_url, new_url)
  loop
    update public.recipes set steps = replace(steps::text, p.old_url, p.new_url)::jsonb
      where position(p.old_url in steps::text) > 0;
    update public.recipes set cover_image = p.new_url
      where cover_image = p.old_url;
  end loop;
end $$;

-- Doit afficher 0
select count(*) as restantes from public.recipes
where steps::text like '%miam.hannoun.net/wp-content%' or cover_image like '%miam.hannoun.net%';
