-- À lancer SEULEMENT si tu confirmes la suppression de « Pâtes carbonara » (fiche vide).
begin;
delete from public.recipes where slug='pates-carbonara';
commit;
