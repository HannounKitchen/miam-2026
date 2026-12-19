-- ============================================================================
-- Hannoun's Kitchen — 0008 : te donner le rôle « super_admin »
-- À lancer APRÈS t'être connecté une première fois sur le site (sinon ton
-- compte n'existe pas encore). Remplace TON_EMAIL par l'adresse utilisée.
-- ============================================================================

update public.profiles
set role = 'super_admin'
where id = (select id from auth.users where email = 'TON_EMAIL');

-- Vérification : doit afficher 1 ligne avec role = super_admin
select p.id, p.display_name, p.role, u.email
from public.profiles p join auth.users u on u.id = p.id
where u.email = 'TON_EMAIL';
