import Link from "@/components/Link";
import type { Lang } from "@/lib/types";

/** Écran « connexion requise » pour les pages liées au compte (Phase 5).
 *  Visuel seulement : l'authentification et les données arrivent plus tard. */
export default function AccountGate({
  lang,
  kicker,
  title,
  desc,
}: {
  lang: Lang;
  kicker: { fr: string; he: string };
  title: { fr: string; he: string };
  desc: { fr: string; he: string };
}) {
  const he = lang === "he";
  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{he ? kicker.he : kicker.fr}</span>
        <h1 className="serif">{he ? title.he : title.fr}</h1>
      </header>
      <div className="soon">
        <p>{he ? desc.he : desc.fr}</p>
        <p className="soon-note">
          {he
            ? "הדף יהיה זמין לאחר ההתחברות (בקרוב)."
            : "Cette page sera disponible une fois connecté (bientôt)."}
        </p>
        <Link className="wbtn primary" href="/connexion">
          {he ? "התחברות" : "Se connecter"}
        </Link>
      </div>
    </div>
  );
}
