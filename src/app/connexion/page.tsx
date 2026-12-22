import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import { getAccount } from "@/lib/auth";
import LoginForm from "@/components/LoginForm";
import { headers } from "next/headers";
import { googleDirect } from "@/lib/googleAuth";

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
        showGoogle
        googleDirect={googleDirect((await headers()).get("host"))}
        linkError={!!sp.erreur}
        labels={{
          email: he ? "כתובת אימייל" : "Votre adresse e-mail",
          send: he ? "שלחו לי קוד התחברות" : "Recevoir mon code de connexion",
          sending: he ? "שולח…" : "Envoi…",
          sentTitle: he ? "בדקו את תיבת הדואר" : "Vérifiez votre boîte mail",
          sentBody: he
            ? "שלחנו קוד אל {email}. הקלידו אותו כאן — בלי סיסמה."
            : "Nous avons envoyé un e-mail à {email}. Saisissez ici le code reçu — sans mot de passe.",
          other: he ? "אימייל אחר" : "Utiliser une autre adresse",
          google: he ? "המשך עם Google" : "Continuer avec Google",
          or: he ? "או עם" : "Ou avec",
          error: he ? "לא הצלחנו לשלוח את הקוד. נסו שוב בעוד רגע." : "Impossible d'envoyer le code. Réessayez dans un instant.",
          errorLink: sp.erreur === "google" ? (he ? "ההתחברות עם Google נכשלה. נסו שוב." : "La connexion Google n'a pas abouti. Réessayez.") : he ? "הקישור פג תוקף או כבר נוצל. בקשו קישור חדש." : "Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.",
          codeLabel: he ? "הקוד שקיבלתם" : "Code reçu par e-mail",
          codeGo: he ? "כניסה" : "Valider le code",
          codeBad: he ? "קוד שגוי או שפג תוקפו." : "Code incorrect ou expiré.",
          privacy: he
            ? "בלי סיסמה. Google משמש רק לזיהוי. לפרטים: מדיניות הפרטיות."
            : "Pas de mot de passe. Google ne sert qu'à vous identifier. Détails : politique de confidentialité.",
        }}
      />
    </div>
  );
}
