import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getCategoryCounts } from "@/lib/recipes";
import { getLang, pick, t } from "@/lib/i18n";
import type { CategoryType } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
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

const TYPE_LABELS: Record<CategoryType, { fr: string; he: string }> = {
  course: { fr: "Par type de plat", he: "לפי סוג מנה" },
  origin: { fr: "Par origine", he: "לפי מוצא" },
  holiday: { fr: "Fêtes juives", he: "חגים יהודיים" },
  other: { fr: "Autres", he: "אחר" },
};
const ORDER: CategoryType[] = ["course", "origin", "holiday", "other"];

export default async function CategoriesPage() {
  const lang = await getLang();
  const [categories, counts] = await Promise.all([getCategories(), getCategoryCounts()]);

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{lang === "he" ? "ניווט" : "Explorer"}</span>
        <h1 className="serif">{lang === "he" ? "קטגוריות" : "Catégories"}</h1>
      </header>

      {ORDER.map((type) => {
        const list = categories.filter((c) => c.type === type);
        if (!list.length) return null;
        return (
          <section className="sec" key={type}>
            <div className="head">
              <h2 className="serif">{TYPE_LABELS[type][lang]}</h2>
            </div>
            <div className="cats">
              {list.map((c) => {
                const name = pick(c.name_fr, c.name_he, lang);
                const n = counts[c.id] ?? 0;
                return (
                  <Link className="cat" key={c.id} href={`/categories/${c.slug}`}>
                    <div className="ic">{name.charAt(0)}</div>
                    <div>
                      {name}
                      <small>
                        {n} {t("unit.recipesCount", lang)}
                      </small>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
