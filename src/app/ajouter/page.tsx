import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import { getCategories } from "@/lib/recipes";
import { CANONICAL_HOLIDAYS } from "@/lib/holidays";
import RecipeEditor, { type EditorLabels } from "@/components/RecipeEditor";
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
  const he = lang === "he";

  // Origines = celles du site (table categories, type « origin »), avec liste de secours identique
  const FALLBACK_ORIGINS = [
    { slug: "francaise", name_fr: "Française", name_he: "צרפתי" },
    { slug: "sefarade", name_fr: "Séfarade", name_he: "ספרדי" },
    { slug: "ashkenaze", name_fr: "Ashkénaze", name_he: "אשכנזי" },
    { slug: "moyen-orient", name_fr: "Moyen-Orient", name_he: "המזרח התיכון" },
    { slug: "asiatique", name_fr: "Asiatique", name_he: "אסייתי" },
    { slug: "professionnelle", name_fr: "Professionnelle", name_he: "מקצועי" },
    { slug: "autre", name_fr: "Autre", name_he: "אחר" },
  ];
  let origins: { slug: string; name_fr: string; name_he: string | null }[] = FALLBACK_ORIGINS;
  try {
    const fromDb = (await getCategories()).filter((c) => c.type === "origin");
    if (fromDb.length) origins = fromDb;
  } catch {}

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
    min: he ? "דק׳" : "min",
    hour: he ? "שע׳" : "h",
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
    isHe: he,
    linkBtn: he ? "קישור למתכון אחר" : "Lier une recette",
    linkPhrase: he ? "ראו גם את המתכון" : "Voir la recette",
    linkPh: he ? "שם המתכון…" : "Titre de la recette…",
    linkNone: he ? "לא נמצא מתכון" : "Aucune recette trouvée",
    linkRemove: he ? "הסרת הקישור" : "Retirer le lien",
    timeTitle: he ? "זמנים" : "Temps",
    classTitle: he ? "סיווג" : "Classement",
    holidaysLbl: he ? "חגים" : "Fêtes",
    originLbl: he ? "מקור" : "Origine",
    chooseMany: he ? "בחרו (אפשר כמה)" : "Choisir (plusieurs possibles)",
    holidays: CANONICAL_HOLIDAYS.map((h) => ({ value: h.slug, label: he ? h.name_he : h.name_fr })),
    origins: origins.map((o) => ({ value: o.slug, label: (he && o.name_he) || o.name_fr })),
    reorder: he ? "גרירה לשינוי סדר" : "Glisser pour réordonner",
    stepPhoto: he ? "הוספת תמונה לשלב" : "Ajouter une photo à cette étape",
    tip: he ? "טיפ של השף" : "Astuce du chef",
    tipOpt: he ? "לא חובה" : "facultatif",
    tipPh: he ? "עצה, וריאציה, תוספת…" : "Un conseil, une variante, un accord…",
    remove: he ? "מחיקה" : "Supprimer",
    needLogin: he ? "כדי לפרסם יש להתחבר (חינם, בלי סיסמה)." : "Pour publier, connectez-vous (gratuit, sans mot de passe).",
    loginCta: he ? "התחברות" : "Se connecter",
    needTitle: he ? "הוסיפו כותרת למתכון." : "Ajoutez d'abord un titre à la recette.",
    failed: he ? "השמירה נכשלה. נסו שוב." : "L'enregistrement a échoué. Réessayez dans un instant.",
    savedDb: he ? "✓ הטיוטה נשמרה בחשבון שלך" : "✓ Brouillon enregistré dans votre compte",
    viewIt: he ? "צפייה במתכון" : "Voir la recette",
    busy: he ? "שומר…" : "Enregistrement…",
    ingNote: he ? "הוספת הערה למצרך" : "Ajouter une note à l'ingrédient",
    ingNotePh: he ? "הערה (למשל: עדיף אורגני)" : "Note (ex. : si possible bio)",
    kosherWarn: he
      ? "שימו לב: מתכונים שאינם כשרים יידחו אוטומטית."
      : "À savoir : les recettes qui ne sont pas casher sont automatiquement rejetées.",
    saveTitle: he ? "שמירת המתכון" : "Enregistrer la recette",
    infoMember: he
      ? "המתכון יישמר אצלך בלבד, ב״המתכונים שלי״."
      : "La recette sera enregistrée pour vous seul, dans « Mes recettes ».",
    infoAdmin: he
      ? "תחילה נשמר אצלך. אחר כך אפשר לפרסם באתר לכולם."
      : "Elle est d'abord enregistrée pour vous. Vous pourrez ensuite la publier sur le site.",
    draft: he ? "טיוטה" : "Brouillon",
    saved: he ? "✓ הטיוטה נשמרה במכשיר" : "✓ Brouillon enregistré sur cet appareil",
    publishMine: he ? "פרסום עבורי" : "Publier pour moi",
    publishedMine: he ? "המתכון פורסם עבורך" : "Recette publiée pour vous",
    publishAll: he ? "פרסום באתר לכולם" : "Publier sur le site pour tout le monde",
    publishedAll: he ? "המתכון פורסם באתר" : "Recette publiée sur le site",
    toModeration: he ? "שליחה לאישור לפרסום באתר" : "Envoyer à la modération pour le site",
    sentModeration: he ? "נשלח לאישור. תקבלו עדכון." : "Envoyée à la modération, en attente d'approbation",
    roleLabel: he ? "תצוגה מקדימה של תפקיד:" : "Aperçu du rôle :",
    roleMember: he ? "חבר" : "membre",
    roleAdmin: he ? "מנהל" : "admin",
    categories: [
      { value: "quotidien", label: he ? "יומיומי" : "Quotidien" },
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
