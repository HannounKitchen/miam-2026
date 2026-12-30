import type { Metadata } from "next";
import Link from "@/components/Link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getLang } from "@/lib/i18n";
import { getAccount, isAdmin } from "@/lib/auth";
import AccountName from "@/components/AccountName";
import AccountAvatar from "@/components/AccountAvatar";
import LangToggle from "@/components/LangToggle";
import AppsPanel from "@/components/AppsPanel";
import { todoistConfigured, todoistToken } from "@/lib/todoist";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "ניהול החשבון — Hannoun's Kitchen" : "Gestion du compte — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function GestionComptePage({
  searchParams,
}: {
  searchParams: Promise<{ todoist?: string }>;
}) {
  const flag = (await searchParams).todoist ?? null;
  const lang = await getLang();
  const he = lang === "he";
  const account = await getAccount();
  if (!account) redirect("/connexion?next=/gestion-compte");
  const todoistOn = !!(await todoistToken());
  // connecteur Claude : la ligne n'apparaît que si Claude a été autorisé
  const claudeOn = (await (await createClient()).rpc("mcp_status")).data === true;
  async function disconnectClaude() {
    "use server";
    await (await createClient()).rpc("mcp_revoke");
    revalidatePath("/gestion-compte");
  }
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
    ["apps", he ? "אפליקציות" : "Applications"],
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
            <AccountAvatar userId={account.id} initial={account.avatar} letter={(shown[0] ?? "?").toUpperCase()} he={he} />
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
                <small>{he ? "בכל כניסה נשלח אליכם קוד באימייל." : "À chaque connexion, un code vous est envoyé par e-mail."}</small>
              </span>
              <form action="/auth/signout" method="post">
                <button type="submit" className="pbtn">{he ? "התנתקות" : "Se déconnecter"}</button>
              </form>
            </div>
          </section>

          <section className="acct-card" id="apps">
            <div className="acct-ttl">{he ? "אפליקציות" : "Applications"}</div>
            {claudeOn && (
              <div className="acct-row">
                <span className="rinfo">
                  <b>Claude <em className="app-on">· {he ? "מחובר" : "connecté"}</em></b>
                  <small>{he ? "יכול לראות את רשימת הקניות ולהוסיף לה פריטים." : "Peut voir votre liste de courses et y ajouter des articles."}</small>
                </span>
                <form action={disconnectClaude}>
                  <button type="submit" className="pbtn">{he ? "ניתוק" : "Déconnecter"}</button>
                </form>
              </div>
            )}
            <AppsPanel
              connected={todoistOn}
              configured={todoistConfigured()}
              flag={flag}
              labels={{
                todoistSub: he ? "כל פריט ברשימת הקניות הופך למשימה בפרויקט שבחרתם." : "Chaque article de votre liste devient une tâche, dans le projet de votre choix.",
                connect: he ? "חיבור" : "Connecter",
                disconnect: he ? "ניתוק" : "Déconnecter",
                connected: he ? "מחובר" : "connecté",
                project: he ? "פרויקט" : "Projet",
                inbox: he ? "תיבת הדואר הנכנס" : "Boîte de réception",
                loading: he ? "טוען…" : "Chargement…",
                expired: he ? "החיבור פג — חברו מחדש." : "Connexion expirée : reconnectez-vous.",
                missing: he ? "החיבור ל-Todoist עדיין לא הוגדר באתר." : "La connexion Todoist n'est pas encore activée sur le site.",
                error: he ? "החיבור ל-Todoist נכשל. נסו שוב." : "La connexion à Todoist a échoué. Réessayez.",
                ok: he ? "Todoist מחובר." : "Todoist est connecté.",
                keepSub: he ? "שליחה בלחיצה: הרשימה מועתקת ו-Keep נפתח." : "Envoi en un geste : la liste est copiée et Keep s'ouvre.",
                notesSub: he ? "שליחה דרך תפריט השיתוף של האייפון." : "Envoi via le menu Partager de l'iPhone.",
                share: he ? "שיתוף" : "Par partage",
                shareDone: "",
                soon: "",
              }}
            />
          </section>

          <section className="acct-card" id="pref">
            <div className="acct-ttl">{T.pref}</div>
            <div className="acct-row">
              <span className="rinfo">
                <b>{he ? "שפת האתר" : "Langue du site"}</b>
              </span>
              <LangToggle lang={lang} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
