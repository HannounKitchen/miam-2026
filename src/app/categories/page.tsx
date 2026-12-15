import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getCategoryCounts } from "@/lib/recipes";
import { getLang, pick, t } from "@/lib/i18n";
import { holidayEmoji } from "@/lib/holidays";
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
  const [categories, counts] = await Promise.all([getCategories(), getCategoryCounts()]);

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
        const list = categories.filter((c) => c.type === type);
        if (!list.length) return null;
        const isHoliday = type === "holiday";
        return (
          <section className="cat-sec" key={type}>
            <div className="chead">
              <h2 className="serif">{TYPE_LABELS[type][lang]}</h2>
              <small>
                {list.length} {COUNT_LABELS[type][lang]}
              </small>
            </div>

            {isHoliday ? (
              <div className="fete-row">
                {list.map((c) => {
                  const name = pick(c.name_fr, c.name_he, lang);
                  const n = counts[c.id] ?? 0;
                  return (
                    <Link className="fete" key={c.id} href={`/categories/${c.slug}`}>
                      <span className="femoji">{holidayEmoji(c.name_fr || name)}</span>
                      <span className="fname serif">{name}</span>
                      <small>
                        {n} {t("unit.recipesCount", lang)}
                      </small>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="ctile-grid">
                {list.map((c, i) => {
                  const name = pick(c.name_fr, c.name_he, lang);
                  const n = counts[c.id] ?? 0;
                  return (
                    <Link className="ctile" key={c.id} href={`/categories/${c.slug}`}>
                      <div className={`cph ${GRAD[i % GRAD.length]}`}>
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
            )}
          </section>
        );
      })}
    </div>
  );
}
