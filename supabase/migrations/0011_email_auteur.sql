-- ============================================================================
-- Hannoun's Kitchen — 0011 : l'admin peut lire l'e-mail de l'auteur d'une recette
-- (pour lui annoncer l'acceptation). À lancer dans Supabase → SQL Editor (Run).
-- Réservé aux admins ; ne renvoie qu'un e-mail, pour une recette précise.
-- ============================================================================
create or replace function public.admin_author_email(p_recipe uuid)
returns text language plpgsql security definer set search_path = public as $$
declare e text;
begin
  if not public.is_admin() then
    raise exception 'réservé aux administrateurs';
  end if;
  select u.email into e
    from public.recipes r join auth.users u on u.id = r.author_id
   where r.id = p_recipe;
  return e;
end $$;

revoke all on function public.admin_author_email(uuid) from public;
grant execute on function public.admin_author_email(uuid) to authenticated;
