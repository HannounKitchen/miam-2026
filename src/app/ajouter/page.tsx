import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getLang } from "@/lib/i18n";
import RecipeEditor from "@/components/RecipeEditor";
import { buildEditorLabels } from "./labels";
import { getAccount, isAdmin } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "הוספת מתכון — Hannoun's Kitchen" : "Ajouter une recette — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function AddRecipePage() {
  const lang = await getLang();
  const account = await getAccount();
  if (!account) redirect("/connexion?next=/ajouter"); // visiteur non connecté : connexion d'abord, puis retour ici
  const he = lang === "he";

  const labels = await buildEditorLabels(he);

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{he ? "מתכון חדש" : "Nouvelle recette"}</span>
        <h1 className="serif">{he ? "הוספת מתכון" : "Ajouter une recette"}</h1>
        <p className="pagehead-sub">
          {he
            ? "מלאו את השדות, הוסיפו מצרכים ושלבים, ואז שמרו."
            : "Remplissez les champs, ajoutez vos ingrédients et vos étapes, puis enregistrez."}
        </p>
      </header>
      <RecipeEditor labels={labels} account={account ? { id: account.id, admin: isAdmin(account) } : null} />
    </div>
  );
}
