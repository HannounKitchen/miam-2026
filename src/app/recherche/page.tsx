import type { Metadata } from "next";
import { searchRecipes } from "@/lib/recipes";
import { getLang, t } from "@/lib/i18n";
import RecipeCard from "@/components/RecipeCard";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "חיפוש — Hannoun's Kitchen" : "Rechercher — Hannoun's Kitchen",
    description:
      lang === "he"
        ? "חפשו בין 127 מתכונים משפחתיים."
        : "Cherchez parmi les 127 recettes de famille de Hannoun's Kitchen.",
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const lang = await getLang();
  const query = (q ?? "").trim();
  const results = query ? await searchRecipes(query, 48) : [];

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{lang === "he" ? "חיפוש" : "Rechercher"}</span>
        <h1 className="serif">
          {lang === "he" ? "מצאו מתכון" : "Trouver une recette"}
        </h1>
      </header>

      <form className="searchform" action="/recherche" method="get" role="search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <line x1="20" y1="20" x2="16.5" y2="16.5" />
        </svg>
        <input
          type="text"
          name="q"
          defaultValue={query}
          autoFocus
          placeholder={t("search.placeholder", lang)}
          aria-label={t("search.placeholder", lang)}
        />
        <button type="submit">{lang === "he" ? "חיפוש" : "Rechercher"}</button>
      </form>

      {query ? (
        results.length > 0 ? (
          <>
            <p className="searchcount">
              {results.length}{" "}
              {lang === "he"
                ? `תוצאות עבור « ${query} »`
                : `résultat${results.length > 1 ? "s" : ""} pour « ${query} »`}
            </p>
            <div className="grid">
              {results.map((r, i) => (
                <RecipeCard key={r.id} recipe={r} lang={lang} index={i} />
              ))}
            </div>
          </>
        ) : (
          <p className="empty">
            {lang === "he"
              ? `אין תוצאות עבור « ${query} ».`
              : `Aucun résultat pour « ${query} ».`}
          </p>
        )
      ) : (
        <p className="searchhint">
          {lang === "he"
            ? "הקלידו שם מנה או מרכיב כדי להתחיל."
            : "Tapez le nom d'un plat ou d'un ingrédient pour commencer."}
        </p>
      )}
    </div>
  );
}
