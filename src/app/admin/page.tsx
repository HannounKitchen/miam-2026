import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import AdminTabs from "@/components/AdminTabs";
import {
  addFeatured,
  moveFeatured,
  removeFeatured,
  unpublishRecipe,
} from "./actions";

export const metadata: Metadata = { title: "Administration — Hannoun's Kitchen", robots: { index: false } };

type R = {
  id: string;
  slug: string;
  title_fr: string;
  status: string;
  created_at: string;
  author_id: string | null;
  cover_image: string | null;
  is_featured: boolean;
  featured_order: number | null;
};

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ modere?: string; mail?: string }> }) {
  const me = await getAccount();
  if (!me) redirect("/connexion?next=/admin");
  if (!isAdmin(me)) {
    return (
      <div className="wrap">
        <header className="pagehead">
          <span className="kicker">Administration</span>
          <h1 className="serif">Accès réservé</h1>
          <p className="pagehead-sub">Cet espace est réservé aux administrateurs du site.</p>
        </header>
        <Link className="wbtn primary" href="/">Retour à l&apos;accueil</Link>
      </div>
    );
  }

  const sb = await createClient();
  const [all, members] = await Promise.all([
    sb
      .from("recipes")
      .select("id,slug,title_fr,status,created_at,author_id,cover_image,is_featured,featured_order")
      .order("created_at", { ascending: false })
      .limit(1000),
    sb.from("profiles").select("id", { count: "exact", head: true }),
  ]);
  const recipes = (all.data ?? []) as R[];

  const pending = recipes.filter((r) => r.status === "pending");
  const published = recipes.filter((r) => r.status === "published");
  const featured = recipes
    .filter((r) => r.is_featured)
    .sort((a, b) => (a.featured_order ?? 999) - (b.featured_order ?? 999));
  const candidates = published.filter((r) => !r.is_featured).sort((a, b) => a.title_fr.localeCompare(b.title_fr, "fr"));

  const authorIds = [...new Set(pending.map((r) => r.author_id).filter(Boolean))] as string[];
  const names = new Map<string, string>();
  if (authorIds.length) {
    const p = await sb.from("profiles").select("id,display_name").in("id", authorIds);
    (p.data ?? []).forEach((x) => names.set(x.id as string, (x.display_name as string) || "Membre"));
  }

  const sp = await searchParams;
  const mailTxt: Record<string, string> = {
    sent: "L'auteur a reçu un e-mail.",
    off: "E-mail non envoyé : l'envoi d'e-mails n'est pas encore activé.",
    none: "E-mail non envoyé : adresse de l'auteur introuvable.",
    failed: "L'e-mail n'a pas pu être envoyé.",
  };
  const count = (s: string) => recipes.filter((r) => r.status === s).length;

  return (
    <div className="wrap adm">
      <header className="pagehead">
        <span className="kicker">Administration</span>
        <h1 className="serif">Tableau de bord</h1>
        <p className="pagehead-sub">Modération, sélection « À la une » et vue d&apos;ensemble du site.</p>
      </header>

      <AdminTabs active="gestion" />

      {sp.modere === "ok" && <p className="ed-flash">✓ Recette approuvée. {mailTxt[sp.mail ?? ""] ?? ""}</p>}
      {sp.modere === "refuse" && <p className="ed-flash">Recette refusée : elle est repassée en privé chez son auteur.</p>}

      <div className="adm-stats">
        <div><b>{published.length}</b><span>publiées</span></div>
        <div className={pending.length ? "hot" : ""}><b>{pending.length}</b><span>à modérer</span></div>
        <div><b>{count("private") + count("draft")}</b><span>privées / brouillons</span></div>
        <div><b>{members.count ?? 0}</b><span>membres</span></div>
      </div>

      <section className="adm-card" id="moderation">
        <h2 className="serif">À modérer {pending.length > 0 && <em>{pending.length}</em>}</h2>
        {pending.length === 0 ? (
          <p className="adm-empty">Aucune recette en attente. Tout est à jour ✓</p>
        ) : (
          <ul className="adm-list">
            {pending.map((r) => (
              <li key={r.id}>
                <div className="adm-main">
                  <b>{r.title_fr}</b>
                  <small>
                    par {(r.author_id && names.get(r.author_id)) || "un membre"} · proposée le {fmt(r.created_at)} ·{" "}
                    <Link href={`/recettes/${r.slug}`} target="_blank">voir la recette ↗</Link>
                  </small>
                </div>
                <div className="adm-acts">
                  <Link className="adm-btn ok" href={`/admin/moderer/${r.id}`}>Modérer</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="adm-card" id="une">
        <h2 className="serif">Slider « À la une » <em>{featured.length}</em></h2>
        <p className="adm-hint">L&apos;ordre ci-dessous est celui du slider de l&apos;accueil.</p>
        {featured.length === 0 ? (
          <p className="adm-empty">Aucune recette à la une.</p>
        ) : (
          <ol className="adm-list num">
            {featured.map((r, i) => (
              <li key={r.id}>
                <div className="adm-main"><b>{r.title_fr}</b></div>
                <div className="adm-acts row">
                  <form action={moveFeatured}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="dir" value="-1" />
                    <button className="adm-ico" type="submit" disabled={i === 0} aria-label="Monter">↑</button>
                  </form>
                  <form action={moveFeatured}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="dir" value="1" />
                    <button className="adm-ico" type="submit" disabled={i === featured.length - 1} aria-label="Descendre">↓</button>
                  </form>
                  <form action={removeFeatured}>
                    <input type="hidden" name="id" value={r.id} />
                    <button className="adm-btn ghost" type="submit">Retirer</button>
                  </form>
                </div>
              </li>
            ))}
          </ol>
        )}
        <form action={addFeatured} className="adm-add">
          <select name="id" required defaultValue="">
            <option value="" disabled>Ajouter une recette publiée…</option>
            {candidates.map((r) => (
              <option key={r.id} value={r.id}>{r.title_fr}</option>
            ))}
          </select>
          <button className="adm-btn ok" type="submit">Ajouter à la une</button>
        </form>
      </section>

      <section className="adm-card" id="publiees">
        <h2 className="serif">Dernières recettes publiées</h2>
        <ul className="adm-list">
          {published.slice(0, 12).map((r) => (
            <li key={r.id}>
              <div className="adm-main">
                <b>{r.title_fr}</b>
                <small>{fmt(r.created_at)} · <Link href={`/recettes/${r.slug}`}>ouvrir ↗</Link></small>
              </div>
              <div className="adm-acts row">
                <form action={unpublishRecipe}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="adm-btn ghost" type="submit">Dépublier</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
