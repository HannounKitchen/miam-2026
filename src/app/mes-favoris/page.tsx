import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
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
  const he = lang === "he";

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{lang === "he" ? "האזור שלי" : "Mon espace"}</span>
        <h1 className="serif">{lang === "he" ? "המועדפים שלי" : "Mes favoris"}</h1>
        <p className="pagehead-sub">
          {lang === "he"
            ? "המתכונים האהובים עליכם, מסודרים בקטגוריות משלכם"
            : "Vos recettes préférées, classées dans vos propres catégories"}
        </p>
      </header>

      <FavCollections
        lang={lang}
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
          emptyAll: he ? "עדיין אין מועדפים — לחצו על הכוכב בכל מתכון." : "Pas encore de favori — touchez l'étoile sur une recette pour l'ajouter.",
          featured: he ? "מומלץ" : "Coup de cœur",
          addFav: he ? "הוספה למועדפים" : "Ajouter aux favoris",
          loginHint: he ? "התחברו כדי לשמור את המועדפים בחשבון ולסנכרן בין מכשירים." : "Connectez-vous pour garder vos favoris dans votre compte et les retrouver sur tous vos appareils.",
          loginCta: he ? "התחברות" : "Se connecter",
        }}
      />
    </div>
  );
}
