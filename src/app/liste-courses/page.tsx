import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import ShoppingList from "@/components/ShoppingList";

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

  const groups = [
    {
      title: he ? "פירות וירקות" : "Fruits & légumes",
      items: [
        { id: "citrons", name: he ? "לימונים" : "Citrons", from: he ? "עוף בלימון" : "Poulet au citron", qty: "× 4" },
        { id: "oignons", name: he ? "בצלים" : "Oignons", from: "Couscous", qty: "× 3" },
        { id: "epinards", name: he ? "תרד" : "Épinards", from: "Bourekas", qty: "500 g" },
        { id: "oranges", name: he ? "תפוזים" : "Oranges", from: he ? "סלט תפוזים" : "Salade d'oranges", qty: "× 5" },
      ],
    },
    {
      title: he ? "מכולת" : "Épicerie",
      items: [
        { id: "semoule", name: he ? "סולת" : "Semoule", from: "Couscous", qty: "1 kg" },
        { id: "poischiches", name: he ? "חומוס גרגרים" : "Pois chiches", from: "Houmous", qty: "400 g" },
        { id: "amandes", name: he ? "שקדים" : "Amandes", from: he ? "עוגת שקדים" : "Gâteau aux amandes", qty: "200 g" },
        { id: "cannelle", name: he ? "קינמון" : "Cannelle", from: he ? "סלט תפוזים" : "Salade d'oranges", qty: "1 c. à café" },
      ],
    },
    {
      title: he ? "מוצרים טריים" : "Frais",
      items: [
        { id: "oeufs", name: he ? "ביצים" : "Œufs", from: "Challah", qty: "× 6" },
        { id: "beurre", name: he ? "חמאה" : "Beurre", from: he ? "טארט לימון" : "Tarte aux citrons", qty: "250 g" },
      ],
    },
    {
      title: he ? "מאפייה" : "Boulangerie",
      items: [{ id: "farine", name: he ? "קמח" : "Farine", from: "Challah", qty: "1 kg" }],
    },
  ];

  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{he ? "האזור שלי" : "Mon espace"}</span>
        <h1 className="serif">{he ? "רשימת הקניות שלי" : "Ma liste de courses"}</h1>
        <p className="pagehead-sub">
          {he
            ? `${total} פריטים — מהמתכונים שלכם ומההוספות שלכם`
            : `${total} articles — issus de vos recettes et de vos ajouts`}
        </p>
      </header>

      <ShoppingList
        groups={groups}
        labels={{
          clear: he ? "ניקוי המסומנים" : "Vider les articles cochés",
          copy: he ? "ייצוא הרשימה" : "Exporter la liste",
          copied: he ? "הרשימה הועתקה" : "Liste copiée dans le presse-papiers",
          add: he ? "הוספת פריט…" : "Ajouter un article…",
          todo: "Todoist",
          todoProject: he ? "פרויקט ב-Todoist (לא חובה)" : "Projet Todoist (facultatif)",
          todoOpen: he ? "פתיחה ב-Todoist" : "Ouvrir dans Todoist",
        }}
      />
    </div>
  );
}
