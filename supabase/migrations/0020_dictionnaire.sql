-- ============================================================================
-- Hannoun's Kitchen — 0020 : dictionnaire de cuisine (mots expliqués automatiquement)
-- À lancer dans Supabase → SQL Editor (Run).
-- Lecture publique, écriture réservée aux administrateurs.
-- ============================================================================
create table if not exists public.glossary (
  id          uuid primary key default gen_random_uuid(),
  term_fr     text not null,
  variants_fr text not null default '',
  def_fr      text not null default '',
  term_he     text not null default '',
  variants_he text not null default '',
  def_he      text not null default '',
  created_at  timestamptz not null default now()
);

alter table public.glossary enable row level security;

drop policy if exists glossary_read on public.glossary;
create policy glossary_read on public.glossary for select using (true);

drop policy if exists glossary_admin on public.glossary;
create policy glossary_admin on public.glossary for all
  using (public.is_admin()) with check (public.is_admin());

grant select on public.glossary to anon, authenticated;
grant insert, update, delete on public.glossary to authenticated;

-- Mots de départ (repris des explications déjà écrites dans les recettes)
insert into public.glossary (term_fr, variants_fr, def_fr, term_he, variants_he, def_he)
select * from (values
 ('Émincer', 'émincer, émincé, émincés, émincée, émincées, émincez, émince', 'Couper en lamelles fines et régulières.', 'לפרוס דק', '', 'לחתוך לפרוסות דקות ואחידות.'),
 ('Ciseler', 'ciseler, ciselé, ciselés, ciselée, ciselées, ciselez, cisele', 'Couper très finement en petits cubes.', 'לקצוץ דק', '', 'לחתוך לקוביות קטנות מאוד.'),
 ('Julienne', 'julienne, juliennes', 'Couper en fins filaments, en bâtonnets très fins.', 'ג''וליאן', 'ג''וליאן', 'חיתוך לפסים דקים.'),
 ('Saisir', 'saisir, saisi, saisis, saisie, saisies, saisissez, saisissant', 'Exposer un aliment (de la viande, en général) à une température élevée pour faire dorer sa surface.', 'לסגור', '', 'לחשוף מאכל (בדרך כלל בשר) לטמפרטורה גבוהה כדי להשחים את פני השטח שלו.'),
 ('Déglacer', 'déglacer, déglacé, déglacés, déglacée, déglacées, déglacez, déglace', 'Ajouter un liquide dans un récipient chaud pour décoller les sucs caramélisés restés au fond, libérer leurs saveurs et obtenir une sauce riche et aromatique.', 'לדגלז', '', 'להוסיף נוזל לכלי חם כדי לשחרר את המיצים המקורמלים שנדבקו לקרקעית, ולקבל רוטב עשיר וארומטי.'),
 ('Dégazer', 'dégazer, dégazé, dégazée, dégazez, dégaze', 'Presser doucement la pâte levée pour en chasser les bulles d''air piégées. La texture est ainsi plus uniforme (pains, pâtes à pizza, pâtes levées).', 'להוציא אוויר', '', 'ללחוץ בעדינות על הבצק התפוח כדי להוציא את בועות האוויר שנלכדו בו. כך מקבלים מרקם אחיד יותר.'),
 ('Monder', 'monder, mondé, mondés, mondée, mondées, mondez, monde', 'Retirer la peau d''un fruit ou d''un légume : le plonger quelques secondes dans de l''eau bouillante, puis directement dans de l''eau glacée, et l''éplucher avec un petit couteau.', 'לקלף', '', 'להסיר את הקליפה: מטבילים כמה שניות במים רותחים, מעבירים מיד למים קרחים, ומקלפים בעזרת סכין קטנה.'),
 ('Roux', 'roux', 'Mélange de farine et de matière grasse cuit ensemble pour lier une sauce. Il en existe trois types selon la cuisson : blanc, blond ou brun.', 'רו', 'רו', 'תערובת של קמח ושומן שמבשלים יחד כדי להסמיך רוטב. יש שלושה סוגים לפי הבישול: לבן, בהיר או חום.')
) as v(term_fr, variants_fr, def_fr, term_he, variants_he, def_he)
where not exists (select 1 from public.glossary);
