import type { Metadata } from "next";
import Link from "next/link";
import { getLang, formatTime } from "@/lib/i18n";
import { getLatestRecipes } from "@/lib/recipes";
import MyRecipes, { type MyRecipeItem } from "@/components/MyRecipes";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "המתכונים שלי — Hannoun's Kitchen" : "Mes recettes — Hannoun's Kitchen",
    robots: { index: false },
  };
}

const GRAD = ["a", "d", "c", "b", "e", "f"];
const VIEWS = [4820, 3910, 3540, null, 2770, null];
const STATUS: ("published" | "draft")[] = [
  "published",
  "published",
  "published",
  "draft",
  "published",
  "draft",
];

export default async function MesRecettesPage() {
  const lang = await getLang();
  const recipes = (await getLatestRecipes(6)).slice(0, 6);

  const items: MyRecipeItem[] = recipes.map((r, i) => {
    const total = (r.prep_time_min ?? 0) + (r.cook_time_min ?? 0) + (r.rest_time_min ?? 0);
    const status = STATUS[i] ?? "published";
    return {
      slug: r.slug,
      title: lang === "he" && r.title_he ? r.title_he : r.title_fr,
      meta: formatTime(total > 0 ? total : null, lang) || (lang === "he" ? "8 מנות" : "8 parts"),
      status,
      views: status === "published" ? VIEWS[i] ?? 1200 : null,
      grad: GRAD[i % GRAD.length],
    };
  });

  const nPub = items.filter((i) => i.status === "published").length;
  const nDraft = items.length - nPub;

  return (
    <div className="wrap">
      <div className="perso-head">
        <div>
          <span className="kicker">{lang === "he" ? "האזור שלי" : "Mon espace"}</span>
          <h1 className="serif">{lang === "he" ? "המתכונים שלי" : "Mes recettes"}</h1>
          <div className="sub">
            {lang === "he"
              ? `${items.length} מתכונים — ${nPub} פורסמו, ${nDraft} טיוטות`
              : `${items.length} recettes — ${nPub} publiées, ${nDraft} brouillons`}
          </div>
        </div>
        <div className="perso-actions">
          <Link className="pbtn primary" href="/ajouter">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            {lang === "he" ? "הוספת מתכון" : "Ajouter une recette"}
          </Link>
        </div>
      </div>

      <MyRecipes
        items={items}
        labels={{
          all: lang === "he" ? "הכול" : "Toutes",
          published: lang === "he" ? "פורסמו" : "Publiées",
          drafts: lang === "he" ? "טיוטות" : "Brouillons",
          search: lang === "he" ? "סינון המתכונים שלי…" : "Filtrer mes recettes…",
          empty: lang === "he" ? "אין מתכון תואם." : "Aucune recette ne correspond.",
          pub: lang === "he" ? "פורסם" : "Publiée",
          draft: lang === "he" ? "טיוטה" : "Brouillon",
        }}
      />
    </div>
  );
}
