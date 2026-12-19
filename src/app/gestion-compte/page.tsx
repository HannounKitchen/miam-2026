import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getLang } from "@/lib/i18n";
import { getAccount, isAdmin } from "@/lib/auth";
import AccountName from "@/components/AccountName";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "ניהול החשבון — Hannoun's Kitchen" : "Gestion du compte — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function GestionComptePage() {
  const lang = await getLang();
  const he = lang === "he";
  const account = await getAccount();
  if (!account) redirect("/connexion?next=/gestion-compte");
  const shown = account.name || account.email?.split("@")[0] || "";
  const T = {
    kicker: he ? "החשבון שלי" : "Mon compte",
    title: he ? "ניהול החשבון" : "Gestion du compte",
    sub: he ? "נהלו את הפרופיל, ההתחברות וההעדפות שלכם." : "Gérez votre profil, votre connexion et vos préférences.",
    profil: he ? "פרופיל" : "Profil",
    secu: he ? "התחברות ואבטחה" : "Connexion & sécurité",
    pref: he ? "העדפות" : "Préférences",
    data: he ? "הנתונים שלי" : "Mes données",
    danger: he ? "אזור רגיש" : "Zone sensible",
    edit: he ? "עריכה" : "Modifier",
    add: he ? "הוספה" : "Ajouter",
    change: he ? "שינוי" : "Changer",
    unlink: he ? "ניתוק" : "Délier",
    link: he ? "קישור" : "Lier",
    logout: he ? "התנתקות" : "Déconnecter",
  };

  const nav = [
    ["profil", T.profil],
    ["secu", T.secu],
    ["pref", T.pref],
  ];

  const Row = ({
    b,
    s,
    action,
    danger,
    avatar,
  }: {
    b: string;
    s: string;
    action: string;
    danger?: boolean;
    avatar?: string;
  }) => (
    <div className="acct-row">
      {avatar && <span className="ravatar">{avatar}</span>}
      <span className="rinfo">
        <b>{b}</b>
        <small>{s}</small>
      </span>
      <button type="button" className={`pbtn${danger ? " danger" : ""}`}>
        {action}
      </button>
    </div>
  );

  return (
    <div className="wrap">
      <header className="acct-head">
        <span className="kicker">{T.kicker}</span>
        <h1 className="serif">{T.title}</h1>
        <div className="sub">{T.sub}</div>
      </header>

      <div className="acct-layout">
        <aside className="acct-side">
          {nav.map(([id, label], i) => (
            <a key={id} href={`#${id}`} className={i === 0 ? "active" : undefined}>
              {label}
            </a>
          ))}
        </aside>

        <div className="acct-cards">
          <section className="acct-card" id="profil">
            <div className="acct-ttl">{T.profil}</div>
            <div className="acct-row">
              <span className="ravatar">{(shown[0] ?? "?").toUpperCase()}</span>
              <span className="rinfo">
                <b>{shown}</b>
                <small>
                  {isAdmin(account)
                    ? he ? "מנהל/ת האתר" : "Administrateur du site"
                    : he ? "חבר/ה" : "Membre"}
                </small>
              </span>
              {isAdmin(account) && (
                <Link className="pbtn primary" href="/admin">{he ? "ניהול האתר" : "Administration"}</Link>
              )}
            </div>
            <AccountName
              userId={account.id}
              initial={account.name ?? ""}
              labels={{
                title: he ? "שם" : "Nom affiché",
                edit: T.edit,
                save: he ? "שמירה" : "Enregistrer",
                cancel: he ? "ביטול" : "Annuler",
                empty: he ? "לא צוין" : "Non renseigné",
                error: he ? "השמירה נכשלה." : "Enregistrement impossible, réessayez.",
              }}
            />
            <Row b={he ? "דוא״ל" : "Adresse e-mail"} s={account.email ?? ""} action={he ? "קבוע" : "Fixe"} />
          </section>

          <section className="acct-card" id="secu">
            <div className="acct-ttl">{T.secu}</div>
            <div className="acct-row">
              <span className="rinfo">
                <b>{he ? "התחברות ללא סיסמה" : "Connexion sans mot de passe"}</b>
                <small>{he ? "בכל כניסה נשלח אליכם קישור באימייל." : "À chaque connexion, un lien vous est envoyé par e-mail."}</small>
              </span>
              <form action="/auth/signout" method="post">
                <button type="submit" className="pbtn">{he ? "התנתקות" : "Se déconnecter"}</button>
              </form>
            </div>
          </section>

          <section className="acct-card" id="pref">
            <div className="acct-ttl">{T.pref}</div>
            <Row
              b={he ? "שפת האתר" : "Langue du site"}
              s={he ? "מחליפים בלחיצה על FR / עברית בראש הדף." : "Changez-la avec FR / עברית en haut de page."}
              action={he ? "בראש הדף" : "En haut de page"}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
