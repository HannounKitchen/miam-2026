import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";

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
    ["data", T.data],
    ["danger", T.danger],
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
            <Row avatar="N" b={he ? "תמונת פרופיל" : "Photo de profil"} s={he ? "JPG או PNG, עד 2MB" : "JPG ou PNG, 2 Mo maximum"} action={T.change} />
            <Row b={he ? "שם" : "Nom"} s="Noam Hannoun" action={T.edit} />
            <Row b={he ? "דוא״ל" : "Adresse e-mail"} s="noam@exemple.com" action={T.edit} />
            <Row b={he ? "מספר טלפון" : "Numéro de téléphone"} s={he ? "לא צוין" : "Non renseigné"} action={T.add} />
          </section>

          <section className="acct-card" id="secu">
            <div className="acct-ttl">{T.secu}</div>
            <Row b={he ? "סיסמה" : "Mot de passe"} s={he ? "עודכן לפני 3 חודשים" : "Modifié il y a 3 mois"} action={T.edit} />
            <Row b="Google" s={he ? "מקושר — noam@gmail.com" : "Lié — noam@gmail.com"} action={T.unlink} />
            <Row b="Apple" s={he ? "לא מקושר" : "Non lié"} action={T.link} />
            <Row b={he ? "מכשירים מחוברים" : "Appareils connectés"} s={he ? "ניתוק משאר המכשירים" : "Fermer la session sur les autres appareils"} action={T.logout} />
          </section>

          <section className="acct-card" id="pref">
            <div className="acct-ttl">{T.pref}</div>
            <Row b={he ? "שפת האתר" : "Langue du site"} s={he ? "ברירת מחדל: עברית" : "Langue d'affichage par défaut : Français"} action={T.edit} />
          </section>

          <section className="acct-card" id="data">
            <div className="acct-ttl">{T.data}</div>
            <Row b={he ? "ייצוא הנתונים שלי" : "Exporter mes données"} s={he ? "מועדפים, הערות, רשימת קניות" : "Favoris, notes, liste de courses"} action={he ? "ייצוא" : "Exporter"} />
          </section>

          <section className="acct-card danger" id="danger">
            <div className="acct-ttl">{T.danger}</div>
            <Row b={he ? "מחיקת החשבון" : "Supprimer le compte"} s={he ? "פעולה בלתי הפיכה" : "Action définitive et irréversible"} action={he ? "מחיקה" : "Supprimer"} danger />
          </section>
        </div>
      </div>
    </div>
  );
}
