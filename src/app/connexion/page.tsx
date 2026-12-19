import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import { getAccount } from "@/lib/auth";
import LoginForm from "@/components/LoginForm";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "התחברות — Hannoun's Kitchen" : "Connexion — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; erreur?: string }>;
}) {
  const sp = await searchParams;
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/";
  if (await getAccount()) redirect(next);

  const lang = await getLang();
  const he = lang === "he";
  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{he ? "חשבון" : "Compte"}</span>
        <h1 className="serif">{he ? "התחברות" : "Se connecter"}</h1>
        <p className="pagehead-sub">
          {he
            ? "אופציונלי: שמירת מועדפים, רשימת קניות מסונכרנת והערות אישיות."
            : "Facultatif : favoris enregistrés, liste de courses synchronisée et notes personnelles."}
        </p>
      </header>
      <LoginForm
        next={next}
        showGoogle={process.env.NEXT_PUBLIC_GOOGLE_AUTH === "1"}
        linkError={sp.erreur === "1"}
        labels={{
          email: he ? "כתובת אימייל" : "Votre adresse e-mail",
          send: he ? "שלחו לי קישור התחברות" : "Recevoir mon lien de connexion",
          sending: he ? "שולח…" : "Envoi…",
          sentTitle: he ? "בדקו את תיבת הדואר" : "Vérifiez votre boîte mail",
          sentBody: he
            ? "שלחנו קישור התחברות אל {email}. לחצו עליו כדי להיכנס — בלי סיסמה."
            : "Nous avons envoyé un lien de connexion à {email}. Cliquez dessus pour entrer — sans mot de passe.",
          other: he ? "אימייל אחר" : "Utiliser une autre adresse",
          google: he ? "המשך עם Google" : "Continuer avec Google",
          or: he ? "או" : "ou",
          error: he ? "לא הצלחנו לשלוח את הקישור. נסו שוב בעוד רגע." : "Impossible d'envoyer le lien. Réessayez dans un instant.",
          errorLink: he ? "הקישור פג תוקף או כבר נוצל. בקשו קישור חדש." : "Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.",
          privacy: he
            ? "בלי סיסמה ובלי עוגיות מעקב. האימייל משמש רק להתחברות."
            : "Pas de mot de passe, pas de cookies de suivi. Votre e-mail ne sert qu'à vous connecter.",
        }}
      />
    </div>
  );
}
