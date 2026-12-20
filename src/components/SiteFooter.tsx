import Link from "next/link";
import type { Strings } from "@/lib/i18n";

export default function SiteFooter({ s }: { s: Strings }) {
  return (
    <footer>
      <div className="foot">
        <div className="foot-brand">
          <img className="foot-logo" src="/logo.png" alt="Hannoun's Kitchen" />
          <div className="logo">
            Hannoun&apos;s <b>Kitchen</b>
          </div>
          <p>{s["footer.tagline"]}</p>
        </div>
        <div className="foot-top">
          <div className="foot-col">
            <h4>{s["footer.explore"]}</h4>
            <Link href="/recherche">{s["footer.allRecipes"]}</Link>
            <Link href="/categories">{s["nav.categories"]}</Link>
            <Link href="/a-propos">{s["nav.about"]}</Link>
          </div>
          <div className="foot-col">
            <h4>{s["footer.site"]}</h4>
            <Link href="/a-propos">{s["nav.about"]}</Link>
            <Link href="/recherche">{s["search.advanced"]}</Link>
            <Link href="/confidentialite">Confidentialité</Link>
            <span>Français / עברית</span>
          </div>
        </div>
        <div className="foot-bottom">
          <div>{s["footer.rights"]}</div>
          <div>{s["footer.createdBy"]}</div>
        </div>
      </div>
    </footer>
  );
}
