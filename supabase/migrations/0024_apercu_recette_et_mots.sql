-- ============================================================================
-- 0024 — Aperçu visiteur avant publication + 5 mots de plus dans le dictionnaire
-- À lancer UNE FOIS dans Supabase (SQL Editor → New query → Run). Relançable sans risque.
-- ============================================================================

-- 1. Aperçu : la version en cours d'écriture d'une recette est gardée ici (réservé aux admins),
--    pour la montrer « comme un visiteur la verra » sans toucher à la recette publiée.
create table if not exists public.recipe_previews (
  recipe_id  uuid primary key references public.recipes (id) on delete cascade,
  payload    jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.recipe_previews enable row level security;

drop policy if exists recipe_previews_admin on public.recipe_previews;
create policy recipe_previews_admin on public.recipe_previews for all
  using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.recipe_previews to authenticated;

-- 2. Dictionnaire : « chemiser » et quelques termes de pâtisserie courants
insert into public.glossary (term_fr, variants_fr, def_fr, term_he, variants_he, def_he)
select * from (values
 ('Chemiser', 'chemiser, chemisé, chemisés, chemisée, chemisées, chemisez, chemise',
  'Garnir l''intérieur d''un moule de papier cuisson (ou de beurre et de farine) pour que la préparation n''accroche pas et se démoule facilement.',
  'לרפד', 'לרפד, רופד, מרופדת, מרופד, לרפד',
  'לרפד את התבנית בנייר אפייה (או במרגרינה וקמח) כדי שהמאפה לא יידבק ויהיה קל להוציא אותו.'),
 ('Abaisser', 'abaisser, abaissé, abaissée, abaissés, abaissées, abaissez, abaisse',
  'Étaler une pâte au rouleau pour lui donner l''épaisseur voulue.',
  'לרדד', 'לרדד, רודד, מרודד, מרודדת',
  'לפרוש בצק במערוך עד לעובי הרצוי.'),
 ('Napper', 'napper, nappé, nappée, nappés, nappées, nappez, nappe',
  'Recouvrir un plat ou un gâteau d''une fine couche de sauce, de crème ou de glaçage.',
  'לצפות', 'לצפות, מצופה, מצופים',
  'לכסות מנה או עוגה בשכבה דקה של רוטב, קרם או זיגוג.'),
 ('Blanchir', 'blanchir, blanchi, blanchie, blanchis, blanchies, blanchissez',
  'Plonger brièvement un aliment dans l''eau bouillante, puis dans l''eau froide, pour arrêter la cuisson et garder sa couleur.',
  'להלבין', 'להלבין, מולבן, הלבנה',
  'להכניס מזון לזמן קצר למים רותחים ואז למים קרים, כדי לעצור את הבישול ולשמר את הצבע.')
) as v(term_fr, variants_fr, def_fr, term_he, variants_he, def_he)
where not exists (select 1 from public.glossary g where lower(g.term_fr) = lower(v.term_fr));
