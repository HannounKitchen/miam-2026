import { notFound } from "next/navigation";
import Link from "@/components/Link";
import Image from "next/image";
import type { Metadata } from "next";
import { langAlternates, langPath } from "@/lib/langPath";
import { getLang, pick, difficultyLabel, formatTime, t } from "@/lib/i18n";
import { getRecipeBySlug, getLatestRecipes, hasRealPhoto } from "@/lib/recipes";
import type { Recipe } from "@/lib/types";
import Rail from "@/components/Rail";
import RecordRecent from "@/components/RecordRecent";
import IngredientsPanel from "@/components/IngredientsPanel";
import HeroImage from "@/components/HeroImage";
import FavButton from "@/components/FavButton";
import ShareWhatsApp from "@/components/ShareWhatsApp";
import NotesPanel, { type NotesLabels } from "@/components/NotesPanel";
import { getAccount, isAdmin } from "@/lib/auth";
import { todoistToken } from "@/lib/todoist";
import { estimateNutrition, type NutritionEstimate } from "@/lib/nutrition";
import { heName, qtyUnit } from "@/lib/heUnits";
import { frName } from "@/lib/frNames";
import { loadGlossary } from "@/lib/glossary";
import { glossify } from "@/components/glossify";

const RB = ["a", "b", "c", "d", "e", "f"];

import { SITE } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import PreviewChrome from "@/components/PreviewChrome";

// ---------- SEO : métadonnées par recette ----------
// les données structurées pour Google veulent des adresses complètes
const absolute = (u: string) => (u.startsWith("/") ? `${SITE}${u}` : u);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getLang();
  const recipe = await getRecipeBySlug(slug);
  if (!recipe) return { title: "Recette introuvable — Hannoun's Kitchen" };

  const title = pick(recipe.title_fr, recipe.title_he, lang);
  const desc =
    pick(recipe.description_fr, recipe.description_he, lang) ||
    `La recette « ${title} » de Hannoun's Kitchen — cuisine de famille à partager.`;
  const url = `${SITE}${langPath(`/recettes/${recipe.slug}`, lang)}`;
  return {
    title: `${title} — Hannoun's Kitchen`,
    description: desc.slice(0, 180),
    alternates: langAlternates(`/recettes/${recipe.slug}`, lang),
    ...(recipe.status !== "published" ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title,
      description: desc.slice(0, 180),
      url,
      type: "article",
      images: hasRealPhoto(recipe.cover_image) ? [{ url: recipe.cover_image as string }] : undefined,
    },
  };
}

// ---------- Durée ISO 8601 pour les données structurées ----------
function iso(min: number | null): string | undefined {
  if (!min || min <= 0) return undefined;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}`;
}

function totalMin(r: Recipe): number | null {
  const sum = (r.prep_time_min ?? 0) + (r.cook_time_min ?? 0) + (r.rest_time_min ?? 0);
  return sum > 0 ? sum : null;
}

// ---------- Données structurées Recipe (JSON-LD) ----------
function buildJsonLd(r: Recipe, lang: "fr" | "he", nutri: NutritionEstimate | null) {
  const title = pick(r.title_fr, r.title_he, lang);
  const ingredients = r.ingredients.flatMap((sec) =>
    sec.items.map((it) =>
      [qtyUnit(it.quantity, it.unit, lang), lang === "he" ? heName(pick(it.name_fr, it.name_he, lang), it.quantity, it.unit) : frName(pick(it.name_fr, it.name_he, lang), it.quantity, it.unit)].filter(Boolean).join(" ").trim(),
    ),
  );
  const steps = r.steps.flatMap((sec) =>
    sec.items.map((it) => ({
      "@type": "HowToStep",
      name: pick(it.title_fr, it.title_he, lang) || undefined,
      // Google exige un texte pour chaque étape : à défaut, le titre de l'étape
      text: pick(it.text_fr, it.text_he, lang) || pick(it.title_fr, it.title_he, lang),
      image: it.image ? absolute(it.image) : undefined,
    })),
  );
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: title,
    inLanguage: lang,
    description: pick(r.description_fr, r.description_he, lang) || undefined,
    image: hasRealPhoto(r.cover_image) ? [absolute(r.cover_image as string)] : undefined,
    author: { "@type": "Organization", name: "Hannoun's Kitchen" },
    datePublished: r.published_at?.slice(0, 10) || undefined,
    prepTime: iso(r.prep_time_min),
    cookTime: iso(r.cook_time_min),
    totalTime: iso(totalMin(r)),
    recipeYield: r.servings ? `${r.servings}` : undefined,
    recipeIngredient: ingredients.length ? ingredients : undefined,
    recipeInstructions: steps.length ? steps : undefined,
    nutrition: nutri
      ? {
          "@type": "NutritionInformation",
          calories: `${nutri.kcal} kcal`,
          proteinContent: `${nutri.protein} g`,
        }
      : r.calories
        ? { "@type": "NutritionInformation", calories: `${r.calories} kcal` }
        : undefined,
  };
}

// ---------- Icônes ----------
const IC = {
  prep: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
  ),
  cook: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M12 3c1 3 4 4.5 4 8a4 4 0 1 1-8 0c0-1.6.7-2.7 1.4-3.5.2 1.7 1.3 2.1 1.8 1.2.6-1 .2-2.7-.2-3.9.4-.8.8-1.3 1.2-1.8z" /></svg>
  ),
  rest: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12M6 21h12M8 3v4l4 5 4-5V3M8 21v-4l4-5 4 5v4" /></svg>
  ),
  diff: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 20v-5M12 20V9M18 20v-8" /></svg>
  ),
  cal: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 4 13h6l-1 9 9-12h-6z" /></svg>
  ),
  prot: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6.5 7v10M17.5 7v10M4 9v6M20 9v6M6.5 12h11" /></svg>
  ),
  serv: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0-6 6c0 2 1 3.5 2 4.5V20h8v-6.5c1-1 2-2.5 2-4.5a6 6 0 0 0-6-6z" /></svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.52 15.23L2 22l4.9-1.43A10 10 0 1 0 12 2zm0 18.2a8.17 8.17 0 0 1-4.17-1.14l-.3-.18-2.9.85.86-2.83-.2-.3A8.2 8.2 0 1 1 12 20.2z" /><path d="M9.6 7.3c-.18-.4-.36-.41-.53-.42h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.68 2.68 4.16 3.66 2.06.8 2.48.64 2.93.6.45-.04 1.45-.59 1.65-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28-.24-.12-1.45-.72-1.67-.8-.22-.08-.39-.12-.55.12-.16.24-.63.8-.77.96-.14.16-.28.18-.52.06-.24-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.45-1.35-1.69-.14-.24-.01-.37.1-.49.11-.11.24-.28.37-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.34-.74-1.83z" /></svg>
  ),
};

function Stat({ icon, k, v }: { icon: React.ReactNode; k: string; v: string }) {
  return (
    <div>
      <span className="ic">{icon}</span>
      <span className="tx">
        <span className="k">{k}</span>
        <span className="v">{v}</span>
      </span>
    </div>
  );
}

export default async function RecipePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string; lang?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const account = await getAccount();
  // Aperçu admin (depuis l'éditeur) : la version en cours d'écriture, dans la langue choisie
  const preview = sp.preview === "1" && isAdmin(account);
  const lang = preview && (sp.lang === "he" || sp.lang === "fr") ? sp.lang : await getLang();
  const recipe = await getRecipeBySlug(slug);
  if (!recipe) notFound();
  if (preview) {
    const pv = await (await createClient()).from("recipe_previews").select("payload").eq("recipe_id", recipe.id).maybeSingle();
    if (pv.data?.payload) Object.assign(recipe, pv.data.payload as Partial<Recipe>);
  }

  const glossary = await loadGlossary();
  const glossSeen = new Set<string>();
  const title = pick(recipe.title_fr, recipe.title_he, lang);
  const description = pick(recipe.description_fr, recipe.description_he, lang);
  const diff = difficultyLabel(recipe.difficulty, lang);
  const tip = ((lang === "he" && recipe.tip_he) || recipe.tip_fr || "").trim();
  // valeurs enregistrées (calculées par l'IA ou à l'enregistrement) ; sinon estimation à la volée
  const nutri: NutritionEstimate | null =
    recipe.calories && recipe.protein != null ? { kcal: recipe.calories, protein: recipe.protein } : estimateNutrition(recipe.ingredients, recipe.servings);
  const jsonLd = buildJsonLd(recipe, lang, nutri);

  // Labels bilingues locaux
  const L = {
    home: lang === "he" ? "דף הבית" : "Accueil",
    prep: lang === "he" ? "הכנה" : "Préparation",
    cook: lang === "he" ? "בישול" : "Cuisson",
    rest: lang === "he" ? "מנוחה" : "Repos",
    diff: lang === "he" ? "רמת קושי" : "Difficulté",
    cal: lang === "he" ? "קלוריות" : "Calories",
    prot: lang === "he" ? "חלבונים" : "Protéines",
    serv: lang === "he" ? "מנות" : "Portions",
    featured: lang === "he" ? "מומלץ" : "Coup de cœur",
    ingredients: lang === "he" ? "מרכיבים" : "Ingrédients",
    steps: lang === "he" ? "הכנה" : "Préparation",
    share: lang === "he" ? "שיתוף" : "Partager",
    forX: (n: number) =>
      lang === "he" ? `ל-${n} ${t("unit.servings", lang)}` : `Pour ${n} ${t("unit.servings", lang)}`,
    nutri:
      lang === "he"
        ? "קלוריות וחלבונים מוערכים אוטומטית, לכל מנה. ייתכנו טעויות."
        : "Calories et protéines estimées automatiquement, par portion. Il se peut qu'il y ait des erreurs.",
    others: lang === "he" ? "עוד מתכונים לגלות" : "D'autres recettes à découvrir",
    othersSub:
      lang === "he"
        ? "מתכונים אקראיים — החליקו לגלות, לחצו לפתוח."
        : "Au hasard de nos plats — glissez pour explorer, cliquez pour ouvrir.",
    fav: lang === "he" ? "הוספה למועדפים" : "Ajouter aux favoris",
    favOn: lang === "he" ? "במועדפים" : "Dans vos favoris",
    notesTitle: lang === "he" ? "ההערות שלי" : "Mes notes",
    notesArea:
      lang === "he"
        ? "כתבו כאן את ההערות שלכם: וריאציות, טמפרטורת התנור, כמויות מותאמות…"
        : "Écrivez ici vos remarques : variantes, température de votre four, quantités ajustées…",
    notesLockA: lang === "he" ? "התחברו" : "Connectez-vous",
    notesLockB:
      lang === "he"
        ? "כדי לכתוב ולשמור את ההערות האישיות שלכם."
        : "pour écrire et retrouver vos notes personnelles.",
    connect: lang === "he" ? "התחברות" : "Se connecter",
    portions: lang === "he" ? "מנות" : "Portions",
    addToList: lang === "he" ? "הוספה לרשימת הקניות" : "Ajouter aux courses",
    added: lang === "he" ? "נוסף לרשימת הקניות" : "Ajouté à votre liste de courses",
    exportTo: lang === "he" ? "ייצוא גם אל" : "Exporter aussi vers",
    copied: lang === "he" ? "הרשימה הועתקה" : "Liste copiée dans le presse-papiers",
  };

  // Ingrédients sérialisables pour le panneau interactif (portions, cases, export)
  const ingrSections = recipe.ingredients.map((sec) => ({
    name: pick(sec.section_fr, sec.section_he, lang),
    items: sec.items.map((it) => ({
      qty: it.quantity || "",
      unit: it.unit || "",
      name: pick(it.name_fr, it.name_he, lang),
      note: pick(it.notes_fr, it.notes_he, lang),
    })),
  }));

  // Partage WhatsApp (lien direct, sans JS)
  const shareUrl = `${SITE}${langPath(`/recettes/${recipe.slug}`, lang)}`;
  const shareText = encodeURIComponent(`${title} — Hannoun's Kitchen\n${shareUrl}`);

  // Recos : dernières recettes hors recette courante
  const latest = (await getLatestRecipes(20)).filter((r) => hasRealPhoto(r.cover_image) && r.slug !== recipe.slug).slice(0, 6);

  // Panneau « Mes notes » : verrouillé pour les visiteurs ; démo connectée via ?demo=notes
  const he = lang === "he";
  const notesLabels: NotesLabels = {
    title: L.notesTitle,
    area: L.notesArea,
    lockA: L.notesLockA,
    lockB: L.notesLockB,
    connect: L.connect,
    privateTag: he ? "פרטי, רק את/ה רואה" : "Privé, vous seul·e le voyez",
    placeholder: he
      ? "הטיפים, הווריאציות וההתאמות הקטנות שלכם… כשכותבים הערות, המתכון הופך למתכון שלכם."
      : "Vos astuces, vos variantes, vos petits ajustements… En notant, vous faites de cette recette la vôtre.",
    saving: he ? "שומר…" : "Enregistrement…",
    saved: he ? "נשמר" : "Enregistré",
    save: he ? "שמירה" : "Enregistrer",
    unsaved: he ? "לא נשמר עדיין" : "Pas encore enregistré",
    suggTitle: he ? "הצעת שינוי" : "Suggérer une modification",
    suggPlaceholder: he ? "מה כדאי לתקן או לשנות במתכון?" : "Que faudrait-il corriger ou changer dans cette recette ?",
    suggSend: he ? "שליחה" : "Envoyer",
    suggThanks: he ? "תודה, ההצעה נשלחה" : "Merci, suggestion envoyée",
    suggSending: he ? "שולח…" : "Envoi…",
    suggLockB: he ? "כדי להציע שינוי במתכון." : "pour suggérer une modification.",
    suggUnsent: he ? "עדיין לא נשלח" : "Pas encore envoyé",
    suggError: he ? "השליחה נכשלה, נסו שוב" : "Envoi impossible, réessayez",
    demoNote: he
      ? "הדגמה: ההערה נשמרת כרגע במכשיר. עם ההתחברות היא תישמר בחשבון שלך."
      : "Démo : la note est gardée sur cet appareil. Avec la connexion, elle sera enregistrée dans votre compte.",
    previewLabel: he ? "תצוגה מקדימה:" : "Aperçu :",
    asVisitor: he ? "אורח" : "visiteur",
    asMember: he ? "מחובר" : "connecté",
    locale: he ? "he-IL" : "fr-FR",
  };
  const notesPanel = (variant: string) => (
    <NotesPanel variant={variant} slug={recipe.slug} recipeId={recipe.id} userId={account?.id ?? null} labels={notesLabels} />
  );

  return (
    <article className="wrap recipe">
      {preview && <PreviewChrome lang={lang} />}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="crumbs">
        <Link href="/">{L.home}</Link> · <b>{title}</b>
      </nav>

      {recipe.is_featured && (
        <div className="badges">
          <span className="pill">{L.featured}</span>
        </div>
      )}

      <div className="titlerow">
        <h1 className="title serif">{title}</h1>
        <div className="tactions">
          <ShareWhatsApp text={shareText} title={L.share} label={L.share}>
            {IC.whatsapp}
          </ShareWhatsApp>
          <FavButton recipeId={recipe.id} label={L.fav} labelOn={L.favOn} title={L.fav} />
        </div>
      </div>

      {description && <p className="intro">{description}</p>}

      {recipe.status === "published" && (
        <RecordRecent slug={recipe.slug} fr={recipe.title_fr} he={recipe.title_he ?? ""} cover={recipe.cover_image ?? null} />
      )}
      <div className="hero">
        <figure className="photo">
          {recipe.cover_image && <HeroImage src={recipe.cover_image} alt={title} />}
        </figure>
        <div className="hero-info">
          <div className="stats">
            {formatTime(recipe.prep_time_min, lang) && (
              <Stat icon={IC.prep} k={L.prep} v={formatTime(recipe.prep_time_min, lang)!} />
            )}
            {formatTime(recipe.cook_time_min, lang) && (
              <Stat icon={IC.cook} k={L.cook} v={formatTime(recipe.cook_time_min, lang)!} />
            )}
            {formatTime(recipe.rest_time_min, lang) && (
              <Stat icon={IC.rest} k={L.rest} v={formatTime(recipe.rest_time_min, lang)!} />
            )}
            {diff && <Stat icon={IC.diff} k={L.diff} v={diff} />}
            {nutri ? (
              <Stat icon={IC.cal} k={L.cal} v={`\u2066≈ ${nutri.kcal} kcal\u2069`} />
            ) : recipe.calories ? (
              <Stat icon={IC.cal} k={L.cal} v={`\u2066≈ ${recipe.calories} kcal\u2069`} />
            ) : null}
            {nutri ? (
              <Stat icon={IC.prot} k={L.prot} v={`\u2066≈ ${nutri.protein} g\u2069`} />
            ) : null}
          </div>
          {nutri || recipe.calories ? (
            <div className="nutri-note">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
              {L.nutri}
            </div>
          ) : null}
        </div>
      </div>

      <div className="layout">
        <div className="side">
          <IngredientsPanel
            sections={ingrSections}
            baseServings={recipe.servings}
            labels={{
              title: L.ingredients,
              portions: L.portions,
              addToList: L.addToList,
              added: L.added,
              exportTo: L.exportTo,
              copied: L.copied,
              viewList: lang === "he" ? "לרשימת הקניות שלי" : "Voir ma liste de courses",
              todoSent: lang === "he" ? "✓ נשלח ל-Todoist" : "✓ Envoyé vers Todoist",
              todoFail: lang === "he" ? "השליחה נכשלה — בדקו את החיבור בניהול החשבון." : "Envoi impossible : vérifiez la connexion dans Gestion du compte.",
            }}
            recipeId={recipe.id}
            recipeTitle={title}
            todoist={!!(await todoistToken())}
            lang={lang}
          />
          {notesPanel("notes-side")}
        </div>

        <section className="steps">
          <h2 className="serif">{L.steps}</h2>
          {recipe.steps.map((sec, si) => {
            const secName = pick(sec.section_fr, sec.section_he, lang);
            return (
              <div key={si}>
                {secName && <div className="subh">{secName}</div>}
                <ol>
                  {sec.items.map((it, ii) => {
                    const stTitle = pick(it.title_fr, it.title_he, lang);
                    const text = pick(it.text_fr, it.text_he, lang);
                    const gT = glossify(stTitle, glossary, lang, glossSeen);
                    const gX = glossify(text, glossary, lang, glossSeen);
                    return (
                      <li key={ii}>
                        <div className="sc">
                          {stTitle && <p>{gT.nodes}</p>}
                          {text && <p className={stTitle ? "step-note" : undefined}>{gX.nodes}</p>}
                          {it.link?.url && /^https?:\/\//i.test(it.link.url) && (
                            <a className="step-link" href={it.link.url} target="_blank" rel="noopener noreferrer">
                              <span className="sl-t">{(lang === "he" && it.link.title_he) || it.link.title}</span> <span className="sl-a">↗</span>
                            </a>
                          )}
                          {it.link && !it.link.url && (
                            <Link className="step-link" href={`/recettes/${it.link.slug}`}>
                              <span className="sl-p">{lang === "he" ? "לצפייה במתכון" : "Voir la recette"}</span>
                              <span className="sl-t">«&nbsp;{(lang === "he" && it.link.title_he) || it.link.title}&nbsp;»</span>
                              <span className="sl-a">→</span>
                            </Link>
                          )}
                          {it.image && (
                            <figure className="step-photo">
                              <Image
                                src={it.image}
                                alt={stTitle || text.slice(0, 60) || title}
                                fill
                                sizes="300px"
                                style={{ objectFit: "cover" }}
                              />
                            </figure>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
        </section>
      </div>

      {tip && (
        <aside className="chef-tip">
          <div className="ct-t">{lang === "he" ? "טיפ של השף" : "L'astuce du chef"}</div>
          <p>{tip}</p>
        </aside>
      )}

      {notesPanel("notes-flow")}

      {latest.length > 0 && (
        <section className="reco">
          <h2 className="serif">{L.others}</h2>
          <div className="sub">{L.othersSub}</div>
          <Rail drift>
            {latest.map((r, i) => {
              const rt = pick(r.title_fr, r.title_he, lang);
              const rsum =
                (r.prep_time_min ?? 0) + (r.cook_time_min ?? 0) + (r.rest_time_min ?? 0);
              const rtime = formatTime(rsum > 0 ? rsum : null, lang);
              const rdiff = difficultyLabel(r.difficulty, lang);
              return (
                <Link className="rcard" key={r.id} href={`/recettes/${r.slug}`}>
                  <div
                    className={`rph ${RB[i % RB.length]}`}
                    style={
                      r.cover_image
                        ? {
                            backgroundImage: `url(${r.cover_image})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }
                        : undefined
                    }
                  />
                  <div className="rb">
                    <h3 className="serif">{rt}</h3>
                    <div className="m">
                      {rtime && <span>{rtime}</span>}
                      {rtime && rdiff && <span>·</span>}
                      {rdiff && <span>{rdiff}</span>}
                    </div>
                  </div>
                </Link>
              );
            })}
          </Rail>
        </section>
      )}

      {isAdmin(account) && (
        <div className="adm-edit-foot">
          <Link className="adm-edit-btn" href={`/admin/modifier/${recipe.id}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
            </svg>
            <span>Modifier cette recette</span>
            <em>Admin</em>
          </Link>
        </div>
      )}
    </article>
  );
}
