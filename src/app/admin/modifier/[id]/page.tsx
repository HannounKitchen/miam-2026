import Link from "@/components/Link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import RecipeEditor from "@/components/RecipeEditor";
import HebrewEditor from "@/components/HebrewEditor";
import DeleteRecipe from "@/components/DeleteRecipe";
import type { IngredientSection, StepSection } from "@/lib/types";
import { buildEditorLabels } from "@/app/ajouter/labels";
import { loadAliases } from "@/lib/aliases";
import { recipeToInitial } from "@/lib/editorInitial";

export const metadata: Metadata = { title: "Modifier une recette — Hannoun's Kitchen", robots: { index: false } };

/** Modification rapide d'une recette déjà en ligne (admin / super admin). Les traductions hébreu sont conservées. */
export default async function ModifierPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ v?: string }> }) {
  const { id } = await params;
  const he = (await searchParams).v === "he";
  const account = await getAccount();
  if (!account) redirect(`/connexion?next=/admin/modifier/${id}`);
  if (!isAdmin(account)) redirect("/");

  const sb = await createClient();
  const [rec, links] = await Promise.all([
    sb
      .from("recipes")
      .select(
        "id,slug,status,title_fr,title_he,description_he,tip_he,description_fr,tip_fr,prep_time_min,cook_time_min,rest_time_min,servings,difficulty,cover_image,ingredients,steps",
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
  const labels = await buildEditorLabels((await getLang()) === "he");

  const ings = (r.ingredients ?? []) as IngredientSection[];
  const steps = (r.steps ?? []) as StepSection[];
  const toggle = (
    <nav className="adm-filter" aria-label="Version">
      <Link href={`/admin/modifier/${r.id}`} className={he ? undefined : "on"}>Français</Link>
      <Link href={`/admin/modifier/${r.id}?v=he`} className={he ? "on" : undefined}>עברית — version hébreu</Link>
    </nav>
  );

  if (he) {
    return (
      <div className="wrap">
        <header className="pagehead">
          <span className="kicker">Administration · version hébreu</span>
          <h1 className="serif">{r.title_fr}</h1>
          <p className="pagehead-sub">
            Le français est affiché en gris au-dessus de chaque champ ; remplissez seulement l&apos;hébreu. Les unités et les pluriels des
            ingrédients sont gérés automatiquement par le site. <Link href={`/recettes/${r.slug}`}>← Retour à la recette</Link>
          </p>
        </header>
        {toggle}
        <HebrewEditor
          id={r.id}
          slug={r.slug as string}
          fr={{
            title: r.title_fr,
            description: r.description_fr ?? "",
            tip: r.tip_fr ?? "",
            ingredients: ings,
            steps,
          }}
          initial={{
            title: (r.title_he as string | null) ?? "",
            description: (r.description_he as string | null) ?? "",
            tip: (r.tip_he as string | null) ?? "",
            ings: ings.map((g) => ({ section: g.section_he ?? "", items: g.items.map((it) => ({ name: it.name_he ?? "", notes: it.notes_he ?? "" })) })),
            steps: steps.map((g) => ({ section: g.section_he ?? "", items: g.items.map((it) => ({ title: it.title_he ?? "", text: it.text_he ?? "" })) })),
          }}
        />
      </div>
    );
  }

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
      {toggle}
      <RecipeEditor labels={labels} account={{ id: account.id, admin: true }} initial={initial} quickEdit />
      {account.role === "super_admin" && <DeleteRecipe id={r.id} title={r.title_fr} />}
    </div>
  );
}
