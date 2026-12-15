import { createClient } from "@/lib/supabase/server";
import type { Category, Recipe, RecipeCard } from "@/lib/types";

// Colonnes légères communes aux listes de recettes (pas d'ingredients/steps).
const CARD_COLS =
  "id,slug,title_fr,title_he,cover_image,prep_time_min,cook_time_min,rest_time_min,difficulty,servings,is_featured,published_at";

/** Recettes mises en avant (slider d'accueil), dans l'ordre choisi en admin. */
export async function getFeaturedRecipes(limit = 12): Promise<RecipeCard[]> {
  const sb = await createClient();
  const { data, error } = await sb
    .from("recipes")
    .select(CARD_COLS)
    .eq("status", "published")
    .eq("is_featured", true)
    .order("featured_order", { ascending: true, nullsFirst: false })
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as RecipeCard[];
}

/** Dernières recettes publiées. */
export async function getLatestRecipes(limit = 8): Promise<RecipeCard[]> {
  const sb = await createClient();
  const { data, error } = await sb
    .from("recipes")
    .select(CARD_COLS)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as RecipeCard[];
}

/** « Les plus appréciées » : en attendant de vraies stats, un échantillon
 *  aléatoire de recettes publiées (Noam choisira la sélection depuis l'admin). */
export async function getPopularRecipes(limit = 8): Promise<RecipeCard[]> {
  const sb = await createClient();
  const { data, error } = await sb
    .from("recipes")
    .select(CARD_COLS)
    .eq("status", "published")
    .not("cover_image", "is", null)
    .limit(60);
  if (error) throw error;
  const pool = (data ?? []) as RecipeCard[];
  // mélange de Fisher-Yates (côté serveur, pas d'hydratation concernée)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, limit);
}

/** Une recette complète par son slug (ou null si absente / non publiée). */
export async function getRecipeBySlug(slug: string): Promise<Recipe | null> {
  const sb = await createClient();
  const { data, error } = await sb
    .from("recipes")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw error;
  return (data as Recipe) ?? null;
}

/** Toutes les catégories, triées par type puis ordre d'affichage. */
export async function getCategories(): Promise<Category[]> {
  const sb = await createClient();
  const { data, error } = await sb
    .from("categories")
    .select("id,type,slug,name_fr,name_he,display_order")
    .order("type", { ascending: true })
    .order("display_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Category[];
}

/** Recettes publiées d'une catégorie (via la table de liaison). */
export async function getRecipesByCategory(slug: string, limit = 60): Promise<RecipeCard[]> {
  const sb = await createClient();
  const cat = await sb.from("categories").select("id").eq("slug", slug).maybeSingle();
  if (cat.error) throw cat.error;
  if (!cat.data) return [];
  const { data, error } = await sb
    .from("recipe_categories")
    .select(`recipe:recipes!inner(${CARD_COLS})`)
    .eq("category_id", cat.data.id)
    .eq("recipe.status", "published")
    .limit(limit);
  if (error) throw error;
  return (data ?? [])
    .map((row: { recipe: RecipeCard | RecipeCard[] }) =>
      Array.isArray(row.recipe) ? row.recipe[0] : row.recipe,
    )
    .filter((r): r is RecipeCard => Boolean(r));
}

/** Nombre de recettes par catégorie (id -> compte). */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  const sb = await createClient();
  const { data, error } = await sb.from("recipe_categories").select("category_id");
  if (error) throw error;
  const out: Record<string, number> = {};
  for (const row of (data ?? []) as { category_id: string }[]) {
    out[row.category_id] = (out[row.category_id] ?? 0) + 1;
  }
  return out;
}

/** Recherche plein texte simple sur le titre français. */
export async function searchRecipes(query: string, limit = 30): Promise<RecipeCard[]> {
  const q = query.trim();
  if (!q) return [];
  const sb = await createClient();
  const { data, error } = await sb
    .from("recipes")
    .select(CARD_COLS)
    .eq("status", "published")
    .ilike("title_fr", `%${q}%`)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as RecipeCard[];
}
