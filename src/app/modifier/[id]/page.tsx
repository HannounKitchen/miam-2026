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

export const metadata: Metadata = { title: "Modifier ma recette — Hannoun's Kitchen", robots: { index: false } };

/** Modifier une de ses recettes (« Mes recettes ») et choisir son statut : brouillon, privée, envoyée à la modération. */
export default async function ModifierMaRecette({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await getAccount();
  if (!account) redirect(`/connexion?next=/modifier/${id}`);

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
  const admin = isAdmin(account);
  if (r.author_id !== account.id && !admin) redirect("/mes-recettes");
  // En ligne : un admin passe par la modification rapide ; un membre par « Suggérer une modification »
  if (r.status === "published") redirect(admin ? `/admin/modifier/${id}` : `/recettes/${r.slug}`);

  const cats = ((links.data ?? []) as unknown as { categories: { slug: string; type: string } | null }[])
    .map((l) => l.categories)
    .filter((c): c is { slug: string; type: string } => !!c);
  const initial = recipeToInitial(r as Parameters<typeof recipeToInitial>[0], cats);
  initial.aliases = await loadAliases(id);
  const he = (await getLang()) === "he";
  const labels = await buildEditorLabels(he);

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{he ? "המתכון שלי" : "Ma recette"}</span>
        <h1 className="serif">{r.title_fr}</h1>
        <p className="pagehead-sub">
          {he ? "ערכו את המתכון ובחרו את הסטטוס שלו בתחתית העמוד." : "Modifiez la recette, puis choisissez son statut tout en bas."}{" "}
          <Link href="/mes-recettes">{he ? "← המתכונים שלי" : "← Mes recettes"}</Link>
        </p>
      </header>
      <RecipeEditor
        labels={labels}
        account={{ id: account.id, admin }}
        initial={initial}
        statusEdit={{ current: r.status as string }}
      />
    </div>
  );
}
