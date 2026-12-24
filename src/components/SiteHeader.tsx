"use client";

import { useEffect, useState } from "react";
import Link from "@/components/Link";
import type { Lang } from "@/lib/types";
import type { Strings } from "@/lib/i18n";
import LangToggle from "@/components/LangToggle";
import HeaderSearch from "@/components/HeaderSearch";

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16.5" y2="16.5" />
  </svg>
);

export type HeaderAccount = { name: string | null; email: string | null; role: string; avatar?: string | null } | null;

export default function SiteHeader({
  lang,
  s,
  seasonHref = "/categories",
  account = null,
}: {
  lang: Lang;
  s: Strings;
  seasonHref?: string;
  account?: HeaderAccount;
}) {
  const he = lang === "he";
  const shown = account ? account.name || account.email?.split("@")[0] || "" : "";
  const initial = (shown[0] ?? "?").toUpperCase();
  const admin = account?.role === "admin" || account?.role === "super_admin";
  const [open, setOpen] = useState(false);
  const [lockMsg, setLockMsg] = useState(false);
  // La visite guidée ouvre / ferme le menu pour montrer « Ajouter à l'écran d'accueil »
  useEffect(() => {
    const h = (e: Event) => setOpen(!!(e as CustomEvent).detail);
    window.addEventListener("hk:drawer", h);
    return () => window.removeEventListener("hk:drawer", h);
  }, []);
  const close = () => {
    setOpen(false);
    setLockMsg(false);
  };
  // Pages du compte : grisées tant que le visiteur n'est pas connecté
  const locked = !account;
  const lockProps = (href: string) =>
    locked
      ? {
          href,
          className: "locked",
          "aria-disabled": true as const,
          onClick: (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setLockMsg(true);
          },
        }
      : { href };

  return (
    <>
      <header>
        <div className="bar">
          <Link className="logo" href="/" title="Hannoun's Kitchen">
            Hannoun&apos;s <b>Kitchen</b>
          </Link>
          <nav className="links">
            {/* lien simple (pas <Link>) : chaque clic doit tirer une nouvelle recette */}
            <a className="daily-link" href="/au-hasard" rel="nofollow">
              {lang === "he" ? "מתכון אקראי" : "Recette aléatoire"}
            </a>
            <Link className="season-link" href={seasonHref}>
              <span className="season-star">✦</span>
              <span className="season-txt">{s["season.pourim"]}</span>
              <span className="season-arr">→</span>
            </Link>
          </nav>
          <div className="right">
            <HeaderSearch
              lang={lang}
              placeholder={s["search.placeholder"]}
              advanced={s["search.advanced"]}
              enter={lang === "he" ? "↵ אנטר" : "Entrée ↵"}
              group={lang === "he" ? "מתכונים" : "Recettes"}
              empty={lang === "he" ? "לא נמצאו מתכונים." : "Aucune recette trouvée."}
            />
            <LangToggle lang={lang} />
            <Link className="avatar" href={account ? "/gestion-compte" : "/connexion"} title={account ? shown : s["drawer.signIn"]}>
              {account?.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={account.avatar} alt="" referrerPolicy="no-referrer" />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                </svg>
              )}
            </Link>
            <button className="burger" aria-label={s["menu.title"]} onClick={() => setOpen(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className={`drawer-ov${open ? " open" : ""}`} onClick={close} />
      <aside className={`drawer${open ? " open" : ""}`}>
        <div className="dh">
          <div className="logo">{s["menu.title"]}</div>
          <button className="dclose" aria-label="Fermer" onClick={close}>
            ×
          </button>
        </div>
        <nav className="dnav" onClick={close}>
          <Link href="/recherche">
            <SearchIcon />
            {s["search.advanced"]}
          </Link>
          <Link href="/categories">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            {s["nav.categories"]}
          </Link>
          <Link href="/categories/quotidien">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
            </svg>
            {lang === "he" ? "מתכונים יומיומיים" : "Recettes du quotidien"}
          </Link>

          <div className="sep" />
          <Link href="/ajouter">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v8M8 12h8" />
            </svg>
            {s["fab.add"]}
          </Link>
          <Link {...lockProps("/mes-recettes")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 5h16M4 12h16M4 19h10" />
            </svg>
            {lang === "he" ? "המתכונים שלי" : "Mes recettes"}
          </Link>
          <Link {...lockProps("/mes-favoris")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <path d="M12 3l2.7 5.8 6.3.8-4.7 4.3 1.3 6.3L12 17.8 6.1 20.6l1.3-6.3L2.7 9.6l6.3-.8z" />
            </svg>
            {lang === "he" ? "המועדפים שלי" : "Mes favoris"}
          </Link>
          <Link {...lockProps("/liste-courses")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" />
              <path d="M2 3h2.2l2.2 12.3a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L20 7H5.5" />
            </svg>
            {lang === "he" ? "רשימת הקניות שלי" : "Ma liste de courses"}
          </Link>
          <Link {...lockProps("/gestion-compte")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
            </svg>
            {lang === "he" ? "ניהול החשבון" : "Gestion du compte"}
          </Link>

          <div className="sep" />
          <Link href="/a-propos">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <line x1="12" y1="11" x2="12" y2="16" />
              <circle cx="12" cy="8" r=".6" fill="currentColor" />
            </svg>
            {s["nav.about"]}
          </Link>
          <button
            type="button"
            className="dnav-btn"
            onClick={() => {
              close();
              setTimeout(() => window.dispatchEvent(new Event("hk:tour")), 350);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
            </svg>
            {lang === "he" ? "סיור מודרך" : "Visite guidée"}
          </button>
          <button
            type="button"
            className="dnav-btn install-btn"
            onClick={() => {
              close();
              window.dispatchEvent(new Event("hk:install"));
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="2" width="14" height="20" rx="3" />
              <path d="M12 7v7M9 11l3 3 3-3" />
            </svg>
            {lang === "he" ? "הוספה למסך הבית" : "Ajouter à l'écran d'accueil"}
          </button>
          <div className="sep" />
        </nav>
        {account ? (
          <>
            <Link className="acct" href="/gestion-compte" onClick={close}>
              <div className="av">
                {account.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={account.avatar} alt="" referrerPolicy="no-referrer" />
                ) : (
                  initial
                )}
              </div>
              <div>
                <b>{shown}</b>
                <small>{admin ? (he ? "מנהל/ת" : "Administrateur") : he ? "ניהול החשבון" : "Gestion du compte"}</small>
              </div>
            </Link>
            {admin && (
              <Link className="admin-btn" href="/admin" onClick={close}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3l8 3v6c0 4.500-3.400 8-8 9-4.600-1-8-4.500-8-9V6z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                {he ? "ניהול האתר" : "Gérer le site"}
              </Link>
            )}
            {/* les admins se déconnectent depuis « Gestion du compte » */}
            {!admin && (
              <form action="/auth/signout" method="post" className="signout-form">
                <button type="submit" className="signout-btn">
                  {he ? "התנתקות" : "Se déconnecter"}
                </button>
              </form>
            )}
          </>
        ) : (
          <>
            {lockMsg && (
              <p className="lock-msg" role="alert">
                {he ? "התחברו כדי להשתמש באזור האישי." : "Connectez-vous pour accéder à votre espace personnel."}
              </p>
            )}
            <Link className={`acct login${lockMsg ? " attn" : ""}`} href="/connexion" onClick={close}>
              <div className="av">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                </svg>
              </div>
              <div>
                <b>{s["drawer.signIn"]}</b>
                <small>{s["drawer.signInSub"]}</small>
              </div>
            </Link>
          </>
        )}
      </aside>
    </>
  );
}
