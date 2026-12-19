import type { Metadata } from "next";
import { getSearchIndex } from "@/lib/recipes";
import { getLang } from "@/lib/i18n";
import SearchExperience from "@/components/SearchExperience";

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
  const q = ((await searchParams).q ?? "").slice(0, 80);
  const lang = await getLang();
  const he = lang === "he";
  const { items, chips } = await getSearchIndex();

  return (
    <div className="wrap searchhero">
      <header className="pagehead">
        <span className="kicker">{he ? "חיפוש" : "Rechercher"}</span>
        <h1 className="serif">{he ? "מצאו מתכון" : "Trouver une recette"}</h1>
      </header>

      <SearchExperience
        items={items}
        chips={chips}
        lang={lang}
        initialQuery={q}
        labels={{
          placeholder: he ? "שם מנה, מרכיב, חג…" : "Nom de recette, ingrédient, fête…",
          filter: he ? "סינון" : "Filtrer",
          all: he ? "הכול" : "Tout",
          quick: he ? "פחות מ-30 דק׳" : "Moins de 30 min",
          easy: he ? "קל" : "Facile",
          holiday: he ? "לחג" : "Pour une fête",
          sort: he ? "מיון: החדשים ביותר" : "Trier : les plus récentes",
          recipes: he ? "מתכונים" : "recettes",
          empty: he ? "אין תוצאות." : "Aucun résultat.",
          featured: he ? "מומלץ" : "Coup de cœur",
          addFav: he ? "הוספה למועדפים" : "Ajouter aux favoris",
        }}
      />
    </div>
  );
}
