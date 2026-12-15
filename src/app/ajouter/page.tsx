import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import RecipeEditor, { type EditorLabels } from "@/components/RecipeEditor";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "הוספת מתכון — Hannoun's Kitchen" : "Ajouter une recette — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function AddRecipePage() {
  const lang = await getLang();
  const he = lang === "he";

  const labels: EditorLabels = {
    photo: he ? "הוספת תמונה" : "Ajouter une photo",
    photoChange: he ? "החלפת תמונה" : "Changer la photo",
    photoRemove: he ? "הסרת התמונה" : "Retirer la photo",
    title: he ? "שם המתכון" : "Titre de la recette",
    titlePh: he ? "למשל: עוף בלימון" : "Ex. Poulet au citron",
    desc: he ? "תיאור קצר" : "Petite description",
    descPh: he ? "משפט אחד שמעורר תיאבון…" : "Une phrase qui donne envie…",
    info: he ? "פרטים" : "Informations",
    prep: he ? "הכנה" : "Préparation",
    cook: he ? "בישול" : "Cuisson",
    rest: he ? "מנוחה" : "Repos",
    min: he ? "דקות" : "minutes",
    hour: he ? "שעות" : "heures",
    servings: he ? "מנות" : "Portions",
    servingsPh: "4",
    difficulty: he ? "רמת קושי" : "Difficulté",
    easy: he ? "קל" : "Facile",
    medium: he ? "בינוני" : "Moyen",
    hard: he ? "קשה" : "Difficile",
    category: he ? "קטגוריה" : "Catégorie",
    ingredients: he ? "מצרכים" : "Ingrédients",
    ingPh: he ? "למשל: 2 לימונים" : "Ex. 2 citrons",
    addIng: he ? "הוספת מצרך" : "Ajouter un ingrédient",
    steps: he ? "שלבים" : "Étapes",
    stepPh: he ? "תארו את השלב…" : "Décrivez cette étape…",
    addStep: he ? "הוספת שלב" : "Ajouter une étape",
    addSection: he ? "הוספת פרק (למשל: לקרם)" : "Ajouter une section (ex. Pour la crème)",
    sectionPh: he ? "שם הפרק, למשל: לקרם" : "Nom de la section, ex. Pour la crème",
    removeSection: he ? "מחיקת הפרק" : "Supprimer la section",
    stepPhoto: he ? "הוספת תמונה לשלב" : "Ajouter une photo à cette étape",
    tip: he ? "טיפ של השף" : "Astuce du chef",
    tipOpt: he ? "לא חובה" : "facultatif",
    tipPh: he ? "עצה, וריאציה, תוספת…" : "Un conseil, une variante, un accord…",
    remove: he ? "מחיקה" : "Supprimer",
    saveTitle: he ? "שמירת המתכון" : "Enregistrer la recette",
    saveInfo: he
      ? "הטיוטה נשמרת במכשיר. הפרסום באתר יופעל עם ההתחברות."
      : "Le brouillon est gardé sur cet appareil. La publication sur le site s'activera avec la connexion.",
    draft: he ? "טיוטה" : "Brouillon",
    publish: he ? "פרסום באתר" : "Publier sur le site",
    saved: he ? "✓ הטיוטה נשמרה במכשיר" : "✓ Brouillon enregistré sur cet appareil",
    soon: he ? "הפרסום יופעל עם ההתחברות." : "La publication sera active avec la connexion (étape suivante).",
    categories: [
      { value: "entrees", label: he ? "ראשונות" : "Entrées" },
      { value: "plats", label: he ? "עיקריות" : "Plats" },
      { value: "desserts", label: he ? "קינוחים" : "Desserts" },
      { value: "pains-patisseries", label: he ? "לחמים ומאפים" : "Pains & pâtisseries" },
      { value: "sauces", label: he ? "רטבים" : "Sauces" },
      { value: "boissons", label: he ? "משקאות" : "Boissons" },
    ],
  };

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{he ? "מתכון חדש" : "Nouvelle recette"}</span>
        <h1 className="serif">{he ? "הוספת מתכון" : "Ajouter une recette"}</h1>
        <p className="sub">
          {he
            ? "מלאו את השדות, הוסיפו מצרכים ושלבים, ואז שמרו."
            : "Remplissez les champs, ajoutez vos ingrédients et vos étapes, puis enregistrez."}
        </p>
      </header>
      <RecipeEditor labels={labels} />
    </div>
  );
}
