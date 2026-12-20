import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import ShoppingList from "@/components/ShoppingList";
import { todoistToken } from "@/lib/todoist";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title:
      lang === "he" ? "רשימת הקניות שלי — Hannoun's Kitchen" : "Ma liste de courses — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function ListeCoursesPage() {
  const lang = await getLang();
  const he = lang === "he";

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{he ? "האזור שלי" : "Mon espace"}</span>
        <h1 className="serif">{he ? "רשימת הקניות שלי" : "Ma liste de courses"}</h1>
        <p className="pagehead-sub">
          {he
            ? "הפריטים מהמתכונים שלכם ומההוספות שלכם, מסודרים לפי מדף"
            : "Vos ingrédients et vos ajouts, rangés par rayon"}
        </p>
      </header>

      <ShoppingList
        lang={lang}
        todoist={!!(await todoistToken())}
        labels={{
          clear: he ? "ניקוי המסומנים" : "Vider les articles cochés",
          copy: he ? "ייצוא הרשימה" : "Exporter la liste",
          copied: he ? "הרשימה הועתקה" : "Liste copiée dans le presse-papiers",
          add: he ? "הוספת פריט…" : "Ajouter un article…",
          todo: "Todoist",
          todoSent: he ? "✓ נשלח ל-Todoist" : "✓ Envoyé vers Todoist",
          todoFail: he ? "השליחה ל-Todoist נכשלה. בדקו את החיבור בניהול החשבון." : "Envoi impossible : vérifiez la connexion dans Gestion du compte.",
          empty: he ? "הרשימה ריקה — הוסיפו מצרכים ממתכון או כתבו כאן." : "Liste vide — ajoutez les ingrédients d'une recette, ou écrivez un article ci-dessus.",
          loginHint: he ? "התחברו כדי לסנכרן את הרשימה בין המכשירים." : "Connectez-vous pour retrouver votre liste sur tous vos appareils.",
          loginCta: he ? "התחברות" : "Se connecter",
        }}
      />
    </div>
  );
}
