import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import { getFeaturedRecipes } from "@/lib/recipes";
import RecipeCard from "@/components/RecipeCard";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "המועדפים שלי — Hannoun's Kitchen" : "Mes favoris — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function FavorisPage() {
  const lang = await getLang();
  const favs = (await getFeaturedRecipes(6)).slice(0, 6);
  const n = favs.length;

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{lang === "he" ? "האזור שלי" : "Mon espace"}</span>
        <h1 className="serif">{lang === "he" ? "המועדפים שלי" : "Mes favoris"}</h1>
        <p className="pagehead-sub">
          {lang === "he"
            ? `${n} מתכונים שמורים — תמצאו אותם במבט אחד`
            : `${n} recettes enregistrées — retrouvez-les en un clin d'œil`}
        </p>
      </header>

      <div className="grid">
        {favs.map((r, i) => (
          <RecipeCard key={r.id} recipe={r} lang={lang} index={i} />
        ))}
      </div>
    </div>
  );
}
