import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getLang, pick, difficultyLabel, formatTime, t } from "@/lib/i18n";
import { getRecipeBySlug, getLatestRecipes } from "@/lib/recipes";
import type { Recipe } from "@/lib/types";
import RecipeCard from "@/components/RecipeCard";
import Rail from "@/components/Rail";

const SITE = "https://miam-2026.vercel.app";

// ---------- SEO : métadonnées par recette ----------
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
  const url = `${SITE}/recettes/${recipe.slug}`;
  return {
    title: `${title} — Hannoun's Kitchen`,
    description: desc.slice(0, 180),
    alternates: { canonical: url },
    openGraph: {
      title,
      description: desc.slice(0, 180),
      url,
      type: "article",
      images: recipe.cover_image ? [{ url: recipe.cover_image }] : undefined,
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
function buildJsonLd(r: Recipe, lang: "fr" | "he") {
  const title = pick(r.title_fr, r.title_he, lang);
  const ingredients = r.ingredients.flatMap((sec) =>
    sec.items.map((it) =>
      [it.quantity, it.unit, pick(it.name_fr, it.name_he, lang)].filter(Boolean).join(" ").trim(),
    ),
  );
  const steps = r.steps.flatMap((sec) =>
    sec.items.map((it) => ({
      "@type": "HowToStep",
      name: pick(it.title_fr, it.title_he, lang) || undefined,
      text: pick(it.text_fr, it.text_he, lang),
      image: it.image || undefined,
    })),
  );
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: title,
    inLanguage: lang,
    description: pick(r.description_fr, r.description_he, lang) || undefined,
    image: r.cover_image ? [r.cover_image] : undefined,
    author: { "@type": "Organization", name: "Hannoun's Kitchen" },
    prepTime: iso(r.prep_time_min),
    cookTime: iso(r.cook_time_min),
    totalTime: iso(totalMin(r)),
    recipeYield: r.servings ? `${r.servings}` : undefined,
    recipeIngredient: ingredients.length ? ingredients : undefined,
    recipeInstructions: steps.length ? steps : undefined,
    nutrition: r.calories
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
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lang = await getLang();
  const recipe = await getRecipeBySlug(slug);
  if (!recipe) notFound();

  const title = pick(recipe.title_fr, recipe.title_he, lang);
  const description = pick(recipe.description_fr, recipe.description_he, lang);
  const diff = difficultyLabel(recipe.difficulty, lang);
  const jsonLd = buildJsonLd(recipe, lang);

  // Labels bilingues locaux
  const L = {
    home: lang === "he" ? "דף הבית" : "Accueil",
    prep: lang === "he" ? "הכנה" : "Préparation",
    cook: lang === "he" ? "בישול" : "Cuisson",
    rest: lang === "he" ? "מנוחה" : "Repos",
    diff: lang === "he" ? "רמת קושי" : "Difficulté",
    cal: lang === "he" ? "קלוריות" : "Calories",
    serv: lang === "he" ? "מנות" : "Portions",
    featured: lang === "he" ? "מומלץ" : "Coup de cœur",
    ingredients: lang === "he" ? "מרכיבים" : "Ingrédients",
    steps: lang === "he" ? "הכנה" : "Préparation",
    share: lang === "he" ? "שיתוף" : "Partager",
    forX: (n: number) =>
      lang === "he" ? `ל-${n} ${t("unit.servings", lang)}` : `Pour ${n} ${t("unit.servings", lang)}`,
    nutri:
      lang === "he"
        ? "קלוריות מוערכות אוטומטית, לכל מנה."
        : "Calories estimées automatiquement, par portion.",
    others: lang === "he" ? "עוד מתכונים לגלות" : "D'autres recettes à découvrir",
  };

  // Partage WhatsApp (lien direct, sans JS)
  const shareUrl = `${SITE}/recettes/${recipe.slug}`;
  const shareText = encodeURIComponent(`${title} — Hannoun's Kitchen\n${shareUrl}`);
  const waHref = `https://wa.me/?text=${shareText}`;

  // Recos : dernières recettes hors recette courante
  const latest = (await getLatestRecipes(8)).filter((r) => r.slug !== recipe.slug).slice(0, 6);

  return (
    <article className="wrap recipe">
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
          <a className="sharebtn" href={waHref} target="_blank" rel="noopener" title={L.share}>
            {IC.whatsapp}
            <span>{L.share}</span>
          </a>
        </div>
      </div>

      {description && <p className="intro">{description}</p>}

      <div className="hero">
        <figure className="photo">
          {recipe.cover_image && (
            <Image
              src={recipe.cover_image}
              alt={title}
              fill
              priority
              sizes="(max-width:820px) 100vw, 640px"
              style={{ objectFit: "cover" }}
            />
          )}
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
            {recipe.calories ? (
              <Stat icon={IC.cal} k={L.cal} v={`≈ ${recipe.calories} kcal`} />
            ) : null}
            {recipe.servings ? (
              <Stat icon={IC.serv} k={L.serv} v={`${recipe.servings}`} />
            ) : null}
          </div>
          {recipe.calories ? (
            <div className="nutri-note">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
              {L.nutri}
            </div>
          ) : null}
        </div>
      </div>

      <div className="layout">
        <div className="side">
          <aside className="panel ingr">
            <h2 className="serif">{L.ingredients}</h2>
            {recipe.servings ? (
              <div className="portions">
                <b>{L.forX(recipe.servings)}</b>
              </div>
            ) : null}
            {recipe.ingredients.map((sec, si) => {
              const secName = pick(sec.section_fr, sec.section_he, lang);
              return (
                <div key={si}>
                  {secName && <div className="subh">{secName}</div>}
                  <ul>
                    {sec.items.map((it, ii) => {
                      const name = pick(it.name_fr, it.name_he, lang);
                      const note = pick(it.notes_fr, it.notes_he, lang);
                      const qty = [it.quantity, it.unit].filter(Boolean).join(" ").trim();
                      return (
                        <li key={ii}>
                          <span className="box" />
                          <span>
                            {qty && <span className="qty">{qty} </span>}
                            {name}
                            {note && <span className="note-inline"> — {note}</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </aside>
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
                    return (
                      <li key={ii}>
                        <div className="sc">
                          {stTitle && <span className="st">{stTitle}</span>}
                          {text && <p>{text}</p>}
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

      {latest.length > 0 && (
        <section className="sec reco" style={{ marginTop: 56 }}>
          <div className="head">
            <h2 className="serif">{L.others}</h2>
          </div>
          <Rail>
            {latest.map((r, i) => (
              <RecipeCard key={r.id} recipe={r} lang={lang} index={i} />
            ))}
          </Rail>
        </section>
      )}
    </article>
  );
}
