import type { Metadata } from "next";
import { langAlternates } from "@/lib/langPath";
import { getLang } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    alternates: langAlternates("/confidentialite", lang),
    title: lang === "he" ? "מדיניות פרטיות — Hannoun's Kitchen" : "Confidentialité — Hannoun's Kitchen",
    description:
      lang === "he"
        ? "אילו נתונים האתר אוסף ולמה."
        : "Quelles données le site Hannoun's Kitchen recueille, et pourquoi.",
  };
}

export default async function PrivacyPage() {
  const lang = await getLang();
  const he = lang === "he";
  const items = he
    ? [
        ["הגלישה באתר", "אין צורך בחשבון. אין פרסומות ואין שירותי מעקב של צד שלישי."],
        ["מדידת קהל", "כדי לדעת כמה אנשים משתמשים באתר, נשמר עוגיית זיהוי אנונימית (hk_vid, עד 13 חודשים) ומספר נתונים כלליים: הדף שנפתח, השפה, סוג המכשיר, מאיפה הגעתם, כמה זמן נשארתם והמילים שהקלדתם בחיפוש. לא נשמרים שם, אימייל או כתובת IP, ואי אפשר לקשר את הנתונים אליכם. הסטטיסטיקות האנונימיות נשמרות לאורך זמן."],
        ["התחברות", "ההתחברות (אופציונלית) מתבצעת דרך Google. אנו מקבלים את השם, כתובת האימייל והתמונה כדי ליצור את החשבון — לא את הסיסמה."],
        ["מה נשמר בחשבון", "המועדפים, רשימת הקניות וההערות האישיות שלכם, כדי שיופיעו בכל מכשיר. רק אתם רואים אותם."],
        ["הכתבה קולית", "אם תלחצו על המיקרופון ברשימת הקניות, הקול מתומלל על ידי שירות הזיהוי של הדפדפן שלכם (Apple או Google). האתר לא שומר הקלטות."],
        ["Todoist", "אם תחברו את Todoist, אישור הגישה נשמר בעוגייה פרטית במכשיר שלכם, רק כדי להוסיף משימות שביקשתם."],
        ["Claude", "אם תאשרו ל-Claude, הוא יוכל לראות את רשימת הקניות שלכם ולהוסיף לה פריטים. אפשר לנתק בכל עת בניהול החשבון."],
        ["שאלות או מחיקה", "פנו אל Hannoun's Kitchen ונמחק את החשבון והנתונים."],
      ]
    : [
        ["Naviguer sur le site", "Aucun compte n'est nécessaire. Pas de publicité, pas de service de suivi tiers."],
        ["Mesure d'audience", "Pour savoir combien de personnes utilisent le site, un identifiant anonyme aléatoire est gardé dans un cookie (« hk_vid », 13 mois maximum), avec quelques données générales : la page ouverte, la langue, le type d'appareil, la provenance, le temps passé et les mots tapés dans la recherche. Aucun nom, e-mail ni adresse IP n'y est associé : il est impossible de remonter jusqu'à vous. Ces statistiques anonymes sont conservées dans le temps."],
        ["Connexion", "La connexion (facultative) passe par Google. Nous recevons votre nom, votre e-mail et votre photo pour créer votre compte — jamais votre mot de passe."],
        ["Ce que le compte conserve", "Vos favoris, votre liste de courses et vos notes personnelles, afin de les retrouver sur tous vos appareils. Vous seul les voyez."],
        ["Dictée vocale", "Si vous touchez le micro de la liste de courses, votre voix est transcrite par le service de reconnaissance de votre navigateur (Apple ou Google). Le site n'enregistre aucun son."],
        ["Todoist", "Si vous connectez Todoist, l'autorisation est gardée dans un cookie privé sur votre appareil, uniquement pour y ajouter les tâches que vous demandez."],
        ["Claude", "Si vous autorisez Claude (l'assistant d'Anthropic), il peut voir votre liste de courses et y ajouter des articles. Vous pouvez couper l'accès à tout moment dans « Gestion du compte »."],
        ["Une question, une suppression", "Écrivez à Hannoun's Kitchen : votre compte et ses données seront supprimés."],
      ];
  return (
    <div className="wrap" style={{ maxWidth: 760 }}>
      <header className="pagehead">
        <span className="kicker">{he ? "פרטיות" : "Confidentialité"}</span>
        <h1 className="serif">{he ? "הנתונים שלכם" : "Vos données"}</h1>
        <p className="pagehead-sub">
          {he ? "בקצרה ובפשטות: מה נאסף ולמה." : "En bref et simplement : ce qui est recueilli, et pourquoi."}
        </p>
      </header>
      {items.map(([t, b]) => (
        <section key={t} style={{ marginBottom: 22 }}>
          <h2 className="serif" style={{ fontSize: 22, marginBottom: 6 }}>{t}</h2>
          <p style={{ color: "var(--muted)", lineHeight: 1.65 }}>{b}</p>
        </section>
      ))}
    </div>
  );
}
