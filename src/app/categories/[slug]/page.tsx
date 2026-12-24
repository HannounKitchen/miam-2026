import Link from "@/components/Link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCategories, getRecipesByCategory } from "@/lib/recipes";
import { langAlternates } from "@/lib/langPath";
import { getLang, pick, t } from "@/lib/i18n";
import { CANONICAL_HOLIDAYS } from "@/lib/holidays";
import RecipeCard from "@/components/RecipeCard";

async function findCategory(slug: string) {
  const cats = await getCategories();
  const db = cats.find((c) => c.slug === slug);
  if (db) return { name_fr: db.name_fr, name_he: db.name_he as string | null };
  // Fête canonique pas encore en base → page vide gracieuse (recettes taguées plus tard)
  const h = CANONICAL_HOLIDAYS.find((x) => x.slug === slug);
  if (h) return { name_fr: h.name_fr, name_he: h.name_he };
  if (slug === "quotidien") return { name_fr: "Quotidien", name_he: "יומיומי" as string | null };
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getLang();
  const cat = await findCategory(slug);
  if (!cat) return { title: "Catégorie introuvable — Hannoun's Kitchen" };
  const name = pick(cat.name_fr, cat.name_he, lang);
  return {
    alternates: langAlternates(`/categories/${slug}`, lang),
    title: `${name} — Hannoun's Kitchen`,
    description:
      lang === "he"
        ? `כל המתכונים בקטגוריה ${name} של Hannoun's Kitchen.`
        : `Toutes les recettes de la catégorie ${name} — Hannoun's Kitchen.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lang = await getLang();
  const cat = await findCategory(slug);
  if (!cat) notFound();

  const name = pick(cat.name_fr, cat.name_he, lang);
  const recipes = await getRecipesByCategory(slug);

  return (
    <div className="wrap">
      <nav className="crumbs" style={{ marginTop: 22, color: "var(--muted)", fontSize: 14 }}>
        <Link href="/categories">{lang === "he" ? "קטגוריות" : "Catégories"}</Link> ·{" "}
        <b style={{ color: "var(--ink)" }}>{name}</b>
      </nav>

      <header className="pagehead">
        <h1 className="serif">{name}</h1>
        <p className="pagehead-sub">
          {recipes.length} {t("unit.recipesCount", lang)}
        </p>
      </header>

      {recipes.length > 0 ? (
        <div className="grid">
          {recipes.map((r, i) => (
            <RecipeCard key={r.id} recipe={r} lang={lang} index={i} />
          ))}
        </div>
      ) : (
        <p className="empty">
          {lang === "he"
            ? "אין עדיין מתכונים בקטגוריה זו."
            : "Aucune recette dans cette catégorie pour le moment."}
        </p>
      )}
    </div>
  );
}
