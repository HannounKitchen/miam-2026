import Link from "next/link";
import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "התחברות — Hannoun's Kitchen" : "Connexion — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function LoginPage() {
  const lang = await getLang();
  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{lang === "he" ? "חשבון" : "Compte"}</span>
        <h1 className="serif">{lang === "he" ? "התחברות" : "Se connecter"}</h1>
      </header>
      <div className="soon">
        <p>
          {lang === "he"
            ? "החיבור יגיע בקרוב: שמירת מועדפים, רשימת קניות מסונכרנת והערות אישיות."
            : "La connexion arrive bientôt : favoris enregistrés, liste de courses synchronisée et notes personnelles."}
        </p>
        <Link className="wbtn primary" href="/">
          {lang === "he" ? "חזרה לדף הבית" : "Retour à l'accueil"}
        </Link>
      </div>
    </div>
  );
}
