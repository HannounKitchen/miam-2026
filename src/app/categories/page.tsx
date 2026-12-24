import Link from "@/components/Link";
import type { Metadata } from "next";
import { getCategories, getCategoryCounts, getMostViewedRecipes, getMostFavoritedRecipes } from "@/lib/recipes";
import RecipeCard from "@/components/RecipeCard";
import Rail from "@/components/Rail";
import { langAlternates } from "@/lib/langPath";
import { getLang, pick, t } from "@/lib/i18n";
import { mergeHolidays } from "@/lib/holidays";
import Image from "next/image";
import type { CategoryType } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    alternates: langAlternates("/categories", lang),
    title:
      lang === "he"
        ? "קטגוריות — Hannoun's Kitchen"
        : "Catégories — Hannoun's Kitchen",
    description:
      lang === "he"
        ? "עיינו במתכונים לפי סוג מנה, מוצא וחגים יהודיים."
        : "Parcourez les recettes par type de plat, origine et fêtes juives.",
  };
}

const GRAD = ["a", "c", "e", "d", "b", "f", "g", "h"];
const TYPE_LABELS: Record<CategoryType, { fr: string; he: string }> = {
  course: { fr: "Par type de plat", he: "לפי סוג מנה" },
  origin: { fr: "Par origine", he: "לפי מוצא" },
  holiday: { fr: "Pour les fêtes juives", he: "לחגים היהודיים" },
  other: { fr: "Autres", he: "אחר" },
};
const COUNT_LABELS: Record<CategoryType, { fr: string; he: string }> = {
  course: { fr: "catégories", he: "קטגוריות" },
  origin: { fr: "traditions", he: "מסורות" },
  holiday: { fr: "occasions", he: "אירועים" },
  other: { fr: "catégories", he: "קטגוריות" },
};
const ORDER: CategoryType[] = ["course", "origin", "other", "holiday"];

export default async function CategoriesPage() {
  const lang = await getLang();
  const [categories, counts, viewed, loved] = await Promise.all([
    getCategories(),
    getCategoryCounts(),
    getMostViewedRecipes(8),
    getMostFavoritedRecipes(8),
  ]);
  const holidayTiles = mergeHolidays(
    categories.filter((c) => c.type === "holiday"),
    counts,
  );

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{lang === "he" ? "ניווט" : "Explorer"}</span>
        <h1 className="serif">{lang === "he" ? "קטגוריות" : "Parcourir les recettes"}</h1>
        <p className="pagehead-sub">
          {lang === "he"
            ? "עיינו לפי סוג מנה, מוצא או חג."
            : "Explorez nos recettes par type de plat, par origine ou par fête."}
        </p>
      </header>

      {ORDER.map((type) => {
        if (type === "holiday") {
          return (
            <section className="cat-sec" key={type}>
              <div className="chead">
                <h2 className="serif">{TYPE_LABELS.holiday[lang]}</h2>
                <small>
                  {holidayTiles.length} {COUNT_LABELS.holiday[lang]}
                </small>
              </div>
              <div className="fete-row">
                {holidayTiles.map((h) => (
                  <Link className={h.cover ? "fete has" : "fete"} key={h.slug} href={`/categories/${h.slug}`}>
                    {h.cover && <Image src={h.cover} alt="" fill sizes="(max-width:760px) 33vw, 300px" className="fphoto" />}
                    <span className="fname serif">{lang === "he" ? h.name_he : h.name_fr}</span>
                    <small>
                      {h.count} {t("unit.recipesCount", lang)}
                    </small>
                  </Link>
                ))}
              </div>
            </section>
          );
        }
        // une catégorie sans recette (ex. Boissons) reste cachée jusqu’à sa première recette
        const list = categories.filter((c) => c.type === type && (counts[c.id] ?? 0) > 0);
        if (!list.length) return null;
        return (
          <section className="cat-sec" key={type}>
            <div className="chead">
              <h2 className="serif">{TYPE_LABELS[type][lang]}</h2>
              <small>
                {list.length} {COUNT_LABELS[type][lang]}
              </small>
            </div>
            <div className="ctile-grid">
              {list.map((c, i) => {
                const name = pick(c.name_fr, c.name_he, lang);
                const n = counts[c.id] ?? 0;
                return (
                  <Link className="ctile" key={c.id} href={`/categories/${c.slug}`}>
                    <div className={`cph ${GRAD[i % GRAD.length]}${c.cover_image ? " has" : ""}`}>
                      {c.cover_image && <Image src={c.cover_image} alt="" fill sizes="(max-width:760px) 50vw, 280px" className="cphoto" />}
                      <span className="count">
                        {n} {t("unit.recipesCount", lang)}
                      </span>
                    </div>
                    <div className="cbody">
                      <h3 className="serif">{name}</h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      {[
        { list: viewed, fr: "Les plus vues", he: "הנצפים ביותר" },
        { list: loved, fr: "Les plus appréciées", he: "האהובים ביותר" },
      ].map(
        (b) =>
          b.list.length > 0 && (
            <section className="cat-sec" key={b.fr}>
              <div className="chead">
                <h2 className="serif">{lang === "he" ? b.he : b.fr}</h2>
              </div>
              <Rail>
                {b.list.map((r, i) => (
                  <RecipeCard key={r.id} recipe={r} lang={lang} index={i} />
                ))}
              </Rail>
            </section>
          ),
      )}
    </div>
  );
}
