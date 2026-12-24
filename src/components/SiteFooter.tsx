import Link from "@/components/Link";
import type { Strings } from "@/lib/i18n";

export default function SiteFooter({ s }: { s: Strings }) {
  return (
    <footer>
      <div className="foot">
        <div className="foot-brand">
          <img className="foot-logo" src="/logo.png" alt="Hannoun's Kitchen" width={568} height={568} loading="lazy" />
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
            <Link href="/categories/quotidien">{s["footer.daily"]}</Link>
          </div>
          <div className="foot-col">
            <h4>{s["footer.mine"]}</h4>
            <Link href="/mes-favoris">{s["nav.myFavorites"]}</Link>
            <Link href="/liste-courses">{s["nav.shoppingList"]}</Link>
            <Link href="/ajouter">{s["fab.add"]}</Link>
          </div>
          <div className="foot-col">
            <h4>{s["footer.site"]}</h4>
            <Link href="/a-propos">{s["nav.about"]}</Link>
            <Link href="/confidentialite">{s["footer.privacy"]}</Link>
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
