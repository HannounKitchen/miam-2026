import Link from "next/link";
import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "הוספת מתכון — Hannoun's Kitchen" : "Ajouter une recette — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function AddRecipePage() {
  const lang = await getLang();
  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{lang === "he" ? "ניהול" : "Administration"}</span>
        <h1 className="serif">{lang === "he" ? "הוספת מתכון" : "Ajouter une recette"}</h1>
      </header>
      <div className="soon">
        <p>
          {lang === "he"
            ? "הוספת מתכונים (כולל ייבוא ותרגום בעזרת בינה מלאכותית) תגיע בשלב הניהול."
            : "L'ajout de recettes (avec import et traduction assistés par IA) arrivera avec la phase administration."}
        </p>
        <Link className="wbtn primary" href="/">
          {lang === "he" ? "חזרה לדף הבית" : "Retour à l'accueil"}
        </Link>
      </div>
    </div>
  );
}
