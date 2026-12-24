import { createClient } from "@/lib/supabase/server";
import type { Category, Recipe, RecipeCard } from "@/lib/types";

// Colonnes légères communes aux listes de recettes (pas d'ingredients/steps).
const CARD_COLS =
  "id,slug,title_fr,title_he,cover_image,prep_time_min,cook_time_min,rest_time_min,difficulty,servings,is_featured,published_at";

/** Recettes mises en avant (slider d'accueil), dans l'ordre choisi en admin. */
/** Vraie photo (pas vide, pas la vignette générique « Photo à venir »). */
export const hasRealPhoto = (u?: string | null): boolean => !!u && !/photo-a-venir/i.test(u);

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
  return ((data ?? []) as RecipeCard[]).filter((r) => hasRealPhoto(r.cover_image));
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
  const pool = ((data ?? []) as RecipeCard[]).filter((r) => hasRealPhoto(r.cover_image));
  // mélange de Fisher-Yates (côté serveur, pas d'hydratation concernée)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, limit);
}

/** Recettes les plus vues / les plus mises en favoris (fonctions SQL 0017). Vide tant que la migration n'est pas lancée. */
async function topBy(fn: "top_viewed_recipes" | "top_favorited_recipes", limit: number): Promise<RecipeCard[]> {
  try {
    const sb = await createClient();
    const { data: top, error } = await sb.rpc(fn, { p_limit: limit });
    if (error || !top?.length) return [];
    const slugs = (top as { slug: string }[]).map((t) => t.slug);
    const { data } = await sb.from("recipes").select(CARD_COLS).eq("status", "published").in("slug", slugs);
    const bySlug = new Map(((data ?? []) as RecipeCard[]).map((r) => [r.slug, r]));
    return slugs.map((sl) => bySlug.get(sl)).filter((r): r is RecipeCard => !!r && hasRealPhoto(r.cover_image));
  } catch {
    return [];
  }
}
export const getMostViewedRecipes = (limit = 8) => topBy("top_viewed_recipes", limit);
export const getMostFavoritedRecipes = (limit = 8) => topBy("top_favorited_recipes", limit);

/** Une recette complète par son slug. La base ne renvoie que ce que le visiteur peut voir :
 *  publiées pour tous ; privées / en attente seulement pour leur auteur et les admins. */
export async function getRecipeBySlug(slug: string): Promise<Recipe | null> {
  const sb = await createClient();
  const { data, error } = await sb
    .from("recipes")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as Recipe) ?? null;
}

/** Toutes les catégories, triées par type puis ordre d'affichage. */
export async function getCategories(): Promise<Category[]> {
  const sb = await createClient();
  const { data, error } = await sb
    .from("categories")
    .select("*")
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

/** Nombre de recettes publiées, affiché dans les textes du site (null si la base ne répond pas). */
export async function getPublishedCount(): Promise<number | null> {
  const sb = await createClient();
  const { count, error } = await sb.from("recipes").select("id", { count: "exact", head: true }).eq("status", "published");
  return error ? null : count;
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

export interface SearchItem {
  id: string;
  slug: string;
  title_fr: string;
  title_he: string | null;
  cover_image: string | null;
  total_min: number | null;
  difficulty: Recipe["difficulty"];
  is_featured: boolean;
  cats: string[]; // slugs de catégories
  holiday: boolean;
  aliases?: string[]; // autres orthographes (recherche seulement)
}

export interface SearchChip {
  slug: string;
  label_fr: string;
  label_he: string | null;
  type: "course" | "origin" | "holiday" | "other";
}

/** Index complet pour la recherche instantanée côté client. */
export async function getSearchIndex(): Promise<{ items: SearchItem[]; chips: SearchChip[] }> {
  const sb = await createClient();
  const aliasRes = await sb.from("recipes").select("id,search_aliases").eq("status", "published"); // erreur ignorée si la colonne n'existe pas encore
  const aliasById = new Map<string, string[]>();
  for (const a of (aliasRes.data ?? []) as { id: string; search_aliases: string | null }[]) {
    const list = (a.search_aliases ?? "").split(",").map((x) => x.trim()).filter(Boolean);
    if (list.length) aliasById.set(a.id, list);
  }
  const [recRes, linkRes] = await Promise.all([
    sb.from("recipes").select(CARD_COLS).eq("status", "published"),
    sb
      .from("recipe_categories")
      .select("recipe_id, categories!inner(slug,type,name_fr,name_he,display_order)"),
  ]);
  if (recRes.error) throw recRes.error;
  if (linkRes.error) throw linkRes.error;

  type Cat = { slug: string; type: string; name_fr: string; name_he: string | null; display_order: number };
  const byRecipe = new Map<string, Cat[]>();
  const chipMap = new Map<string, SearchChip & { order: number }>();

  for (const row of (linkRes.data ?? []) as { recipe_id: string; categories: Cat | Cat[] }[]) {
    const cat = Array.isArray(row.categories) ? row.categories[0] : row.categories;
    if (!cat) continue;
    const list = byRecipe.get(row.recipe_id) ?? [];
    list.push(cat);
    byRecipe.set(row.recipe_id, list);
    if (!chipMap.has(cat.slug)) {
      chipMap.set(cat.slug, {
        slug: cat.slug,
        label_fr: cat.name_fr,
        label_he: cat.name_he,
        type: cat.type as SearchChip["type"],
        order: cat.display_order ?? 999,
      });
    }
  }

  const items: SearchItem[] = ((recRes.data ?? []) as RecipeCard[]).map((r) => {
    const cats = byRecipe.get(r.id) ?? [];
    return {
      id: r.id,
      slug: r.slug,
      title_fr: r.title_fr,
      title_he: r.title_he,
      cover_image: r.cover_image,
      total_min: (r.prep_time_min ?? 0) + (r.cook_time_min ?? 0) + (r.rest_time_min ?? 0) || null,
      difficulty: r.difficulty,
      is_featured: r.is_featured,
      cats: cats.map((c) => c.slug),
      holiday: cats.some((c) => c.type === "holiday"),
      aliases: aliasById.get(r.id),
    };
  });

  // seules les catégories qui ont au moins une recette publiée donnent un filtre
  const published = new Set(items.flatMap((i) => i.cats));
  const chips = [...chipMap.values()]
    .filter((c) => published.has(c.slug))
    .sort((a, b) => a.order - b.order)
    .map(({ slug, label_fr, label_he, type }) => ({ slug, label_fr, label_he, type }));

  return { items, chips };
}

/** Recherche plein texte simple sur le titre français. */
export async function searchRecipes(query: string, limit = 30): Promise<RecipeCard[]> {
  const q = query.trim();
  if (!q) return [];
  const sb = await createClient();
  const safe = q.replace(/[,()%]/g, " ").trim();
  // titre OU autres orthographes ; si la colonne n'existe pas encore (migration 0019), on retombe sur le titre seul
  let res = await sb
    .from("recipes")
    .select(CARD_COLS)
    .eq("status", "published")
    .or(`title_fr.ilike.%${safe}%,search_aliases.ilike.%${safe}%`)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (res.error) {
    res = await sb
      .from("recipes")
      .select(CARD_COLS)
      .eq("status", "published")
      .ilike("title_fr", `%${q}%`)
      .order("published_at", { ascending: false })
      .limit(limit);
  }
  const { data, error } = res;
  if (error) throw error;
  return (data ?? []) as RecipeCard[];
}
