import Link from "@/components/Link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import RecipeEditor from "@/components/RecipeEditor";
import { buildEditorLabels } from "@/app/ajouter/labels";
import { loadAliases } from "@/lib/aliases";
import { recipeToInitial } from "@/lib/editorInitial";
import { fmtBytes, imageWeights } from "@/lib/imageWeights";
import { approveRecipe, rejectRecipe } from "../../actions";
import ModerationShell from "@/components/ModerationShell";
import RecipePage from "@/app/recettes/[slug]/page";

export const metadata: Metadata = { title: "Modérer une recette — Hannoun's Kitchen", robots: { index: false } };

export default async function ModerePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await getAccount();
  if (!account) redirect(`/connexion?next=/admin/moderer/${id}`);
  if (!isAdmin(account)) redirect("/");

  const sb = await createClient();
  const [rec, links] = await Promise.all([
    sb
      .from("recipes")
      .select(
        "id,slug,status,author_id,title_fr,description_fr,tip_fr,prep_time_min,cook_time_min,rest_time_min,servings,difficulty,cover_image,ingredients,steps",
      )
      .eq("id", id)
      .maybeSingle(),
    sb.from("recipe_categories").select("categories(slug,type)").eq("recipe_id", id),
  ]);
  if (!rec.data) notFound();
  const r = rec.data;

  const cats = ((links.data ?? []) as unknown as { categories: { slug: string; type: string } | null }[])
    .map((l) => l.categories)
    .filter((c): c is { slug: string; type: string } => !!c);
  const initial = recipeToInitial(r as Parameters<typeof recipeToInitial>[0], cats);
  initial.aliases = await loadAliases(id);

  let author = "";
  if (r.author_id) {
    const p = await sb.from("profiles").select("display_name").eq("id", r.author_id).maybeSingle();
    author = ((p.data?.display_name as string | null) ?? "").trim();
  }

  // poids des images (visible seulement ici, en modération)
  const photos = await imageWeights([
    { label: "Photo principale", url: r.cover_image },
    ...(r.steps ?? []).flatMap((g: { items: { image?: string }[] }, gi: number) =>
      (g.items ?? []).map((it, ii) => ({ label: `Étape ${gi + 1}.${ii + 1}`, url: it.image })),
    ),
  ]);
  const total = photos.reduce((n, p) => n + (p.bytes ?? 0), 0);

  const labels = await buildEditorLabels((await getLang()) === "he");

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">Modération</span>
        <h1 className="serif">{r.title_fr}</h1>
        <p className="pagehead-sub">
          Proposée par {author || "un membre"}. Voici la recette telle qu&apos;elle s&apos;affichera. Le bouton « Modifier » permet de la corriger ; approuvez ou refusez tout en bas.{" "}
          <Link href="/admin">← Retour</Link>
        </p>
      </header>

      {r.status !== "pending" && (
        <p className="ed-flash">Cette recette n&apos;est plus en attente (statut : {r.status}).</p>
      )}

      <section className="adm-card mod-weights">
        <h2 className="serif">Poids des images</h2>
        {photos.length === 0 ? (
          <p className="adm-hint">Aucune image dans cette recette.</p>
        ) : (
          <>
            <ul className="mod-wlist">
              {photos.map((p, i) => (
                <li key={i} className={p.bytes && p.bytes > 1024 * 1024 ? "big" : ""}>
                  <span>{p.label}</span>
                  <b>{fmtBytes(p.bytes)}</b>
                </li>
              ))}
            </ul>
            <p className="adm-hint">Total : {fmtBytes(total)} (en orange : plus de 1 Mo)</p>
          </>
        )}
      </section>

      <ModerationShell
        view={<RecipePage params={Promise.resolve({ slug: r.slug as string })} searchParams={Promise.resolve({})} />}
        editor={
          <RecipeEditor
            labels={labels}
            account={{ id: account.id, admin: true }}
            initial={initial}
            moderation={{ recipeId: r.id, authorName: author.split(" ")[0] }}
          />
        }
        approve={
          <section className="ed-publish ed-mod">
            <div className="ed-pub-info">
              <b>Approuver tel quel</b>
              <small>La recette est publiée sans modification et {author.split(" ")[0] || "l'auteur"} reçoit un e-mail.</small>
            </div>
            <form action={approveRecipe} className="mod-approve">
              <input type="hidden" name="id" value={r.id} />
              <textarea name="message" rows={2} maxLength={500} placeholder="Un petit mot pour l'auteur (facultatif)" />
              <button className="pbtn primary" type="submit">Approuver</button>
            </form>
          </section>
        }
      />

      <section className="adm-card mod-reject">
        <h2 className="serif">Refuser cette recette</h2>
        <p className="adm-hint">Elle redevient privée chez son auteur, avec votre motif.</p>
        <form action={rejectRecipe} className="adm-rej">
          <input type="hidden" name="id" value={r.id} />
          <input name="note" placeholder="Motif (ex. : non casher)" maxLength={300} />
          <button className="adm-btn no" type="submit">Refuser</button>
        </form>
      </section>
    </div>
  );
}
