import Link from "@/components/Link";
import { getLang } from "@/lib/i18n";

export default async function NotFound() {
  const lang = await getLang();
  const he = lang === "he";
  return (
    <div className="wrap" style={{ padding: "90px 0 40px", textAlign: "center" }}>
      <span className="kicker" style={{ justifyContent: "center" }}>404</span>
      <h1 className="serif" style={{ fontSize: 34, margin: "14px 0 10px" }}>
        {he ? "הדף לא נמצא" : "Page introuvable"}
      </h1>
      <p style={{ color: "var(--muted)", maxWidth: "46ch", margin: "0 auto 26px" }}>
        {he
          ? "הדף הזה עדיין לא קיים או הועבר. חזרו לדף הבית כדי להמשיך לגלות מתכונים."
          : "Cette page n'existe pas encore ou a été déplacée. Revenez à l'accueil pour continuer à parcourir les recettes."}
      </p>
      <Link className="wbtn primary" href="/" style={{ display: "inline-flex" }}>
        {he ? "חזרה לדף הבית" : "Retour à l'accueil"}
      </Link>
    </div>
  );
}
