import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import { getFeaturedRecipes } from "@/lib/recipes";
import RecipeCard from "@/components/RecipeCard";
import FavCollections from "@/components/FavCollections";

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
  const he = lang === "he";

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

      <FavCollections
        items={favs.map((r, i) => ({ id: r.id, card: <RecipeCard recipe={r} lang={lang} index={i} /> }))}
        labels={{
          all: he ? "הכול" : "Toutes",
          newCat: he ? "קטגוריה חדשה" : "Nouvelle catégorie",
          catPh: he ? "שם הקטגוריה (למשל: שבת)" : "Nom (ex. : Shabbat, Rapides…)",
          create: he ? "יצירה" : "Créer",
          cancel: he ? "ביטול" : "Annuler",
          classify: he ? "סיווג לקטגוריות" : "Classer dans mes catégories",
          classifyTitle: he ? "סיווג המתכון" : "Classer cette recette",
          none: he ? "אין עדיין קטגוריות — צרו את הראשונה כאן למטה." : "Pas encore de catégorie — créez la première ci-dessous.",
          emptyCat: he ? "אין עדיין מתכונים כאן." : "Aucune recette ici pour l'instant.",
          rename: he ? "שינוי שם" : "Renommer",
          del: he ? "מחיקת הקטגוריה" : "Supprimer la catégorie",
          delConfirm: he ? "למחוק את הקטגוריה? המתכונים יישארו במועדפים." : "Supprimer cette catégorie ? Les recettes restent dans vos favoris.",
          done: he ? "סיום" : "Terminé",
        }}
      />
    </div>
  );
}
