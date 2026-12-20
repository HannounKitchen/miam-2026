import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import AdminTabs from "@/components/AdminTabs";
import FeaturedPicker from "@/components/FeaturedPicker";
import { getCategories } from "@/lib/recipes";
import { getSliderSettings } from "@/lib/siteSettings";
import {
  addFeatured,
  moveFeatured,
  removeFeatured,
  saveSlider,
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

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ modere?: string; mail?: string; slider?: string }> }) {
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
  const cats = (await getCategories()).filter((c) => c.type !== "origin");
  const sliderCfg = await getSliderSettings();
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
        {sp.slider === "ok" && <p className="ed-flash">✓ Slider enregistré.</p>}
        {!sliderCfg ? (
          <p className="adm-hint">
            Les réglages (catégorie et texte d&apos;affiche) s&apos;activent après la migration 0012. Les recettes
            ajoutées à la main fonctionnent déjà.
          </p>
        ) : (
          <form action={saveSlider} className="sl-form">
            <label>
              <span>Catégorie du slider</span>
              <select name="category" defaultValue={sliderCfg.category ?? ""}>
                <option value="">Aucune (seulement mes recettes choisies)</option>
                {cats.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name_fr}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Texte d&apos;affiche (menu et accueil)</span>
              <input name="label_fr" defaultValue={sliderCfg.label_fr} maxLength={40} placeholder="Spécial Pourim" />
            </label>
            <label>
              <span>Texte en hébreu</span>
              <input name="label_he" dir="rtl" defaultValue={sliderCfg.label_he} maxLength={40} placeholder="מיוחד לפורים" />
            </label>
            <label>
              <span>Nombre de recettes dans le slider</span>
              <input name="count" type="number" min={4} max={24} defaultValue={sliderCfg.count} />
            </label>
            <p className="adm-hint">
              <span className="season-star">✦</span> L&apos;étoile reste toujours à côté du texte d&apos;affiche. Le slider tire
              au hasard des recettes de la catégorie choisie (nouveau tirage à chaque visite), après vos recettes mises en
              avant.
            </p>
            <button className="adm-btn ok" type="submit">Enregistrer</button>
          </form>
        )}

        <h3 className="sl-sub">Recettes mises en avant à la main <small>(affichées en premier)</small></h3>
        {featured.length === 0 ? (
          <p className="adm-empty">Aucune pour l&apos;instant : le slider ne contient que des recettes tirées au hasard.</p>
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
        <FeaturedPicker options={candidates.map((r) => ({ id: r.id, title: r.title_fr }))} action={addFeatured} />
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
