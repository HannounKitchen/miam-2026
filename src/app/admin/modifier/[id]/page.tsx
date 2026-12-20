import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import RecipeEditor from "@/components/RecipeEditor";
import { buildEditorLabels } from "@/app/ajouter/labels";
import { recipeToInitial } from "@/lib/editorInitial";

export const metadata: Metadata = { title: "Modifier une recette — Hannoun's Kitchen", robots: { index: false } };

/** Modification rapide d'une recette déjà en ligne (admin / super admin). Les traductions hébreu sont conservées. */
export default async function ModifierPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await getAccount();
  if (!account) redirect(`/connexion?next=/admin/modifier/${id}`);
  if (!isAdmin(account)) redirect("/");

  const sb = await createClient();
  const [rec, links] = await Promise.all([
    sb
      .from("recipes")
      .select(
        "id,slug,status,title_fr,description_fr,tip_fr,prep_time_min,cook_time_min,rest_time_min,servings,difficulty,cover_image,ingredients,steps",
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
  const labels = await buildEditorLabels((await getLang()) === "he");

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">Administration</span>
        <h1 className="serif">{r.title_fr}</h1>
        <p className="pagehead-sub">
          Modification rapide. Les traductions hébreu des lignes que vous ne changez pas sont conservées ; une ligne modifiée repasse en français
          jusqu'à sa retraduction. <Link href={`/recettes/${r.slug}`}>← Retour à la recette</Link>
        </p>
      </header>
      <RecipeEditor labels={labels} account={{ id: account.id, admin: true }} initial={initial} />
    </div>
  );
}
