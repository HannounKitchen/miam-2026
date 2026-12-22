-- ============================================================================
-- Hannoun's Kitchen — 0026 : gestion des admins, « Photo à venir », sauce nems
-- À lancer dans Supabase → SQL Editor (Run). Rejouable sans risque.
-- ============================================================================
begin;

-- 1) Équipe (réservé au super admin)
create or replace function public.list_team()
returns table (email text, name text, role text)
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin') then
    raise exception 'réservé au super admin';
  end if;
  return query
    select u.email::text, p.display_name::text, p.role::text
    from public.profiles p join auth.users u on u.id = p.id
    where p.role in ('admin', 'super_admin')
    order by p.role desc, u.email;
end $$;

-- nomme (admin) ou retire (member) ; on ne touche jamais à un super admin
create or replace function public.set_team_role(p_email text, p_role text)
returns text language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin') then
    raise exception 'réservé au super admin';
  end if;
  if p_role not in ('admin', 'member') then
    raise exception 'rôle inconnu';
  end if;
  select u.id into uid from auth.users u where lower(u.email) = lower(trim(p_email)) limit 1;
  if uid is null then
    return 'introuvable';
  end if;
  update public.profiles set role = p_role::user_role where id = uid and role <> 'super_admin';
  return 'ok';
end $$;

revoke all on function public.list_team() from public, anon;
revoke all on function public.set_team_role(text, text) from public, anon;
grant execute on function public.list_team() to authenticated;
grant execute on function public.set_team_role(text, text) to authenticated;

-- 2) Recettes sans photo : l'image « Photo à venir »
update public.recipes set cover_image = '/photo-a-venir.svg'
 where cover_image is null or cover_image = '' or cover_image ilike '%photo-a-venir%';

-- 3) Sauce nems / rouleaux de printemps : retire la fausse ligne « Mélanger pour dissoudre le sucre »
update public.recipes r
   set ingredients = (
     select jsonb_agg(
              jsonb_set(g.sec, '{items}', coalesce(
                (select jsonb_agg(i.it order by i.n)
                   from jsonb_array_elements(g.sec -> 'items') with ordinality as i(it, n)
                  where coalesce(i.it ->> 'name_fr', '') not ilike '%pour dissoudre le sucre%'),
                '[]'::jsonb))
              order by g.ord)
       from jsonb_array_elements(r.ingredients) with ordinality as g(sec, ord))
 where r.slug = 'sauce-dipping-nems-et-spring-rolls-rouleaux-de-printemps';

commit;
