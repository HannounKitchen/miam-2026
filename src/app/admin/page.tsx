import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { ACTIVITY_LABEL } from "@/lib/activity";
import AdminTabs from "@/components/AdminTabs";
import FeaturedPicker from "@/components/FeaturedPicker";
import { getCategories } from "@/lib/recipes";
import { getSliderSettings } from "@/lib/siteSettings";
import {
  addFeatured,
  moveFeatured,
  handleSuggestion,
  markActivitySeen,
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

type HeRow = {
  id: string;
  slug: string;
  title_fr: string;
  title_he: string | null;
  description_fr: string | null;
  description_he: string | null;
  ingredients: { section_fr?: string; section_he?: string; items?: { name_fr?: string; name_he?: string; notes_fr?: string; notes_he?: string }[] }[] | null;
  steps: { section_fr?: string; section_he?: string; items?: { title_fr?: string; title_he?: string; text_fr?: string; text_he?: string }[] }[] | null;
};

// Une recette sans vraie photo : pas d'image, ou l'image « Photo à venir » de l'ancien site
const noPhoto = (c: string | null) => !c || /photo-a-venir/i.test(c);

// Ce qu'il manque en hébreu pour une recette (liste vide = traduction complète)
function missingHe(r: HeRow): string[] {
  const m: string[] = [];
  const has = (v?: string | null) => !!(v && v.trim());
  if (!has(r.title_he)) m.push("titre");
  if (has(r.description_fr) && !has(r.description_he)) m.push("description");
  const ing = (r.ingredients ?? []).some(
    (g) => (has(g.section_fr) && !has(g.section_he)) || (g.items ?? []).some((i) => (has(i.name_fr) && !has(i.name_he)) || (has(i.notes_fr) && !has(i.notes_he))),
  );
  if (ing) m.push("ingrédients");
  const st = (r.steps ?? []).some(
    (g) => (has(g.section_fr) && !has(g.section_he)) || (g.items ?? []).some((i) => (has(i.title_fr) && !has(i.title_he)) || (has(i.text_fr) && !has(i.text_he))),
  );
  if (st) m.push("étapes");
  return m;
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ modere?: string; mail?: string; slider?: string; f?: string; supprime?: string; l?: string }> }) {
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
  const [all, members, suggRes, heRes] = await Promise.all([
    sb
      .from("recipes")
      .select("id,slug,title_fr,status,created_at,author_id,cover_image,is_featured,featured_order")
      .order("created_at", { ascending: false })
      .limit(1000),
    sb.from("profiles").select("id", { count: "exact", head: true }),
    sb
      .from("recipe_suggestions")
      .select("id,recipe_id,user_id,body,created_at,recipes(slug,title_fr)")
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(200),
    sb
      .from("recipes")
      .select("id,slug,title_fr,title_he,description_fr,description_he,ingredients,steps")
      .eq("status", "published")
      .limit(1000),
  ]);
  type Sugg = { id: string; recipe_id: string; user_id: string; body: string; created_at: string; recipes: { slug: string; title_fr: string } | null };
  const suggs = (suggRes.error ? [] : (suggRes.data ?? [])) as unknown as Sugg[]; // vide tant que la migration 0015 n'est pas lancée
  const recipes = (all.data ?? []) as R[];

  // Journal des actions des admins : visible seulement par le super admin
  const isSuper = me.role === "super_admin";
  type Act = { id: string; admin_id: string; action: string; recipe_id: string | null; recipe_title: string | null; detail: string | null; created_at: string };
  let acts: Act[] = [];
  if (isSuper) {
    const a = await sb
      .from("admin_activity")
      .select("id,admin_id,action,recipe_id,recipe_title,detail,created_at")
      .is("seen_at", null)
      .order("created_at", { ascending: false })
      .limit(100);
    acts = a.error ? [] : ((a.data ?? []) as Act[]);
  }

  const pending = recipes.filter((r) => r.status === "pending");
  const published = recipes.filter((r) => r.status === "published");
  const featured = recipes
    .filter((r) => r.is_featured)
    .sort((a, b) => (a.featured_order ?? 999) - (b.featured_order ?? 999));
  const candidates = published.filter((r) => !r.is_featured).sort((a, b) => a.title_fr.localeCompare(b.title_fr, "fr"));

  const authorIds = [
    ...new Set([...pending.map((r) => r.author_id), ...suggs.map((x) => x.user_id), ...acts.map((x) => x.admin_id)].filter(Boolean)),
  ] as string[];
  const names = new Map<string, string>();
  if (authorIds.length) {
    const p = await sb.from("profiles").select("id,display_name").in("id", authorIds);
    (p.data ?? []).forEach((x) => names.set(x.id as string, (x.display_name as string) || "Membre"));
  }

  const sp = await searchParams;
  const filter = sp.f === "recettes" || sp.f === "modifs" ? sp.f : "tout";
  const todo = pending.length + suggs.length;
  const showRecipes = filter !== "modifs";
  const showSuggs = filter !== "recettes";
  const mailTxt: Record<string, string> = {
    sent: "L'auteur a reçu un e-mail.",
    off: "E-mail non envoyé : l'envoi d'e-mails n'est pas encore activé.",
    none: "E-mail non envoyé : adresse de l'auteur introuvable.",
    failed: "L'e-mail n'a pas pu être envoyé.",
  };
  const cats = (await getCategories()).filter((c) => c.type !== "origin");
  const sliderCfg = await getSliderSettings();
  const count = (s: string) => recipes.filter((r) => r.status === s).length;
  const real = (r: { slug: string }) => !r.slug.startsWith("__trashed");
  const sansPhoto = published.filter((r) => real(r) && noPhoto(r.cover_image)).sort((a, b) => a.title_fr.localeCompare(b.title_fr, "fr"));
  const sansHe = ((heRes.data ?? []) as unknown as HeRow[])
    .filter(real)
    .map((r) => ({ r, manque: missingHe(r) }))
    .filter((x) => x.manque.length > 0)
    .sort((a, b) => a.r.title_fr.localeCompare(b.r.title_fr, "fr"));
  const listKind = sp.l === "photo" || sp.l === "hebreu" ? sp.l : null;

  return (
    <div className="wrap adm">
      <header className="pagehead">
        <span className="kicker">Administration</span>
        <h1 className="serif">Tableau de bord</h1>
        <p className="pagehead-sub">Modération, sélection « À la une » et vue d&apos;ensemble du site.</p>
      </header>

      <AdminTabs active="gestion" />

      {sp.modere === "ok" && <p className="ed-flash">✓ Recette approuvée. {mailTxt[sp.mail ?? ""] ?? ""}</p>}
      {sp.supprime === "ok" && <p className="ed-flash">✓ Recette supprimée définitivement.</p>}
      {sp.supprime === "erreur" && <p className="ed-flash">La suppression a échoué.</p>}
      {sp.modere === "hebreu" && <p className="ed-flash">Publication impossible : la version hébreu n&apos;est pas complète. Ouvrez « Modérer », puis lancez « Corriger, traduire et calculer ».</p>}
      {sp.modere === "refuse" && <p className="ed-flash">Recette refusée : elle est repassée en privé chez son auteur.</p>}

      <div className="adm-stats">
        <div><b>{published.length}</b><span>publiées</span></div>
        <div className={todo ? "hot" : ""}><b>{todo}</b><span>à modérer</span></div>
        <div><b>{count("private") + count("draft")}</b><span>privées / brouillons</span></div>
        <div><b>{members.count ?? 0}</b><span>membres</span></div>
        <Link href="/admin?l=photo#sans-photo" className={"adm-stat-link" + (sansPhoto.length ? " warn" : "")}>
          <b>{sansPhoto.length}</b><span>sans photo</span>
        </Link>
        <Link href="/admin?l=hebreu#sans-hebreu" className={"adm-stat-link" + (sansHe.length ? " warn" : "")}>
          <b>{sansHe.length}</b><span>sans traduction hébreu</span>
        </Link>
        {isSuper && <div className={acts.length ? "hot" : ""}><b>{acts.length}</b><span>actions d&apos;admins à voir</span></div>}
      </div>

      {listKind === "photo" && (
        <section className="adm-card" id="sans-photo">
          <div className="adm-headrow">
            <h2 className="serif">Recettes sans photo <em>{sansPhoto.length}</em></h2>
            <Link className="adm-btn ghost" href="/admin">Fermer</Link>
          </div>
          {sansPhoto.length === 0 ? (
            <p className="adm-empty">Toutes les recettes publiées ont une photo ✓</p>
          ) : (
            <ul className="adm-list compact">
              {sansPhoto.map((r) => (
                <li key={r.id}>
                  <div className="adm-main">
                    <b>{r.title_fr}</b>
                    <small><Link href={`/recettes/${r.slug}`}>ouvrir ↗</Link></small>
                  </div>
                  <div className="adm-acts row">
                    <Link className="adm-btn ok" href={`/admin/modifier/${r.id}`}>Ajouter une photo</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {listKind === "hebreu" && (
        <section className="adm-card" id="sans-hebreu">
          <div className="adm-headrow">
            <h2 className="serif">Recettes sans traduction hébreu complète <em>{sansHe.length}</em></h2>
            <Link className="adm-btn ghost" href="/admin">Fermer</Link>
          </div>
          {sansHe.length === 0 ? (
            <p className="adm-empty">Toutes les recettes publiées sont traduites en hébreu ✓</p>
          ) : (
            <ul className="adm-list compact">
              {sansHe.map(({ r, manque }) => (
                <li key={r.id}>
                  <div className="adm-main">
                    <b>{r.title_fr}</b>
                    <small>Manque : {manque.join(", ")}</small>
                  </div>
                  <div className="adm-acts row">
                    <Link className="adm-btn ok" href={`/admin/modifier/${r.id}?v=he`}>Traduire</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {isSuper && (
        <section className={"adm-card" + (acts.length ? " adm-act-hot" : "")} id="activite">
          <h2 className="serif">Activité des admins {acts.length > 0 && <em>{acts.length}</em>}</h2>
          {acts.length === 0 ? (
            <p className="adm-empty">Aucune nouvelle action d&apos;un admin. Tout est à jour ✓</p>
          ) : (
            <>
              <ul className="adm-list">
                {acts.map((x) => (
                  <li key={x.id}>
                    <div className="adm-main">
                      <b>
                        {names.get(x.admin_id) || "Un admin"} {ACTIVITY_LABEL[x.action] ?? x.action}{" "}
                        {x.recipe_id ? <Link href={`/recettes/${recipes.find((r) => r.id === x.recipe_id)?.slug ?? ""}`}>« {x.recipe_title} »</Link> : `« ${x.recipe_title} »`}
                      </b>
                      <small>le {fmt(x.created_at)} à {new Date(x.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</small>
                      {x.detail && <p className="adm-sugg-body">{x.detail}</p>}
                    </div>
                    <div className="adm-acts row">
                      {x.recipe_id && x.action !== "rejected" && <Link className="adm-btn" href={`/admin/modifier/${x.recipe_id}`}>Revoir</Link>}
                      <form action={markActivitySeen}>
                        <input type="hidden" name="id" value={x.id} />
                        <button className="adm-btn ghost" type="submit">Vu</button>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
              <form action={markActivitySeen}>
                <button className="adm-btn ok" type="submit">Tout marquer comme vu</button>
              </form>
            </>
          )}
        </section>
      )}

      <section className="adm-card" id="moderation">
        <div className="adm-headrow">
          <h2 className="serif">À modérer {todo > 0 && <em>{todo}</em>}</h2>
          <details className="adm-dd">
            <summary>
              {filter === "tout" ? "Tout" : filter === "recettes" ? "Nouvelles recettes" : "Modifications"}
              <span className="adm-dd-n">{filter === "tout" ? todo : filter === "recettes" ? pending.length : suggs.length}</span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </summary>
            <div className="adm-dd-menu">
              <Link href="/admin#moderation" className={filter === "tout" ? "on" : undefined}>Tout <span>{todo}</span></Link>
              <Link href="/admin?f=recettes#moderation" className={filter === "recettes" ? "on" : undefined}>Nouvelles recettes <span>{pending.length}</span></Link>
              <Link href="/admin?f=modifs#moderation" className={filter === "modifs" ? "on" : undefined}>Modifications <span>{suggs.length}</span></Link>
            </div>
          </details>
        </div>
        {(showRecipes ? pending.length : 0) + (showSuggs ? suggs.length : 0) === 0 ? (
          <p className="adm-empty">Rien à modérer ici. Tout est à jour ✓</p>
        ) : (
          <ul className="adm-list">
            {showRecipes &&
              pending.map((r) => (
                <li key={r.id}>
                  <div className="adm-main">
                    <b><span className="adm-tag new">Nouvelle recette</span>{r.title_fr}</b>
                    <small className="adm-meta">
                      <span className="adm-by">par {(r.author_id && names.get(r.author_id)) || "un membre"}</span>
                      <span className="adm-when">· {fmt(r.created_at)}</span>
                    </small>
                  </div>
                  <div className="adm-acts">
                    <Link className="adm-btn ok" href={`/admin/moderer/${r.id}`}>Modérer</Link>
                  </div>
                </li>
              ))}
            {showSuggs &&
              suggs.map((x) => (
                <li key={x.id}>
                  <div className="adm-main">
                    <b><span className="adm-tag">Modification</span>{x.recipes?.title_fr ?? "Recette supprimée"}</b>
                    <small className="adm-meta">
                      <span className="adm-by">par {names.get(x.user_id) || "un membre"}</span>
                      <span className="adm-when">· {fmt(x.created_at)}</span>
                    </small>
                    <p className="adm-sugg-body">{x.body}</p>
                  </div>
                  <div className="adm-acts row">
                    {x.recipes && <Link className="adm-btn ok" href={`/admin/modifier/${x.recipe_id}`}>Modifier la recette</Link>}
                    <form action={handleSuggestion}>
                      <input type="hidden" name="id" value={x.id} />
                      <input type="hidden" name="status" value="done" />
                      <button className="adm-btn ghost" type="submit">Traitée</button>
                    </form>
                    <form action={handleSuggestion}>
                      <input type="hidden" name="id" value={x.id} />
                      <input type="hidden" name="status" value="rejected" />
                      <button className="adm-btn no" type="submit">Refuser</button>
                    </form>
                  </div>
                </li>
              ))}
          </ul>
        )}
      </section>

      {isSuper && (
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
      )}

      <section className="adm-card" id="publiees">
        <h2 className="serif">Dernières recettes publiées</h2>
        <ul className="adm-list">
          {published.slice(0, 12).map((r) => (
            <li key={r.id}>
              <div className="adm-main">
                <b>{r.title_fr}</b>
                <small>{fmt(r.created_at)} · <Link href={`/recettes/${r.slug}`}>ouvrir ↗</Link></small>
              </div>
              {isSuper && (
                <div className="adm-acts row">
                  <form action={unpublishRecipe}>
                    <input type="hidden" name="id" value={r.id} />
                    <button className="adm-btn ghost" type="submit">Dépublier</button>
                  </form>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
