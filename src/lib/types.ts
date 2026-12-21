// Types partagés pour les données Supabase (miroir du schéma 0001).

export type Lang = "fr" | "he";

export type RecipeStatus = "published" | "private" | "draft" | "pending";
export type RecipeDifficulty = "facile" | "moyen" | "difficile";
export type CategoryType = "course" | "origin" | "holiday" | "other";

export interface IngredientItem {
  quantity: string;
  unit: string;
  name_fr: string;
  name_he: string;
  notes_fr: string;
  notes_he: string;
}

export interface IngredientSection {
  section_fr: string;
  section_he: string;
  items: IngredientItem[];
}

export interface StepItem {
  title_fr: string;
  title_he: string;
  text_fr: string;
  text_he: string;
  image: string;
  link?: { slug: string; title: string; title_he?: string | null; url?: string };
}

export interface StepSection {
  section_fr: string;
  section_he: string;
  items: StepItem[];
}

export interface Category {
  id: string;
  type: CategoryType;
  slug: string;
  name_fr: string;
  name_he: string | null;
  display_order: number;
  cover_image?: string | null; // photo de couverture (recette emblématique), choisie dans le SQL 0022
}

/** Colonnes légères pour les listes / cartes (sans ingredients/steps). */
export interface RecipeCard {
  id: string;
  slug: string;
  title_fr: string;
  title_he: string | null;
  cover_image: string | null;
  prep_time_min: number | null;
  cook_time_min: number | null;
  rest_time_min: number | null;
  difficulty: RecipeDifficulty | null;
  servings: number | null;
  is_featured: boolean;
  published_at: string | null;
}

/** Recette complète (page détail). */
export interface Recipe extends RecipeCard {
  status: RecipeStatus;
  calories: number | null;
  protein?: number | null;
  description_fr: string | null;
  description_he: string | null;
  tip_fr?: string | null;
  tip_he?: string | null;
  ingredients: IngredientSection[];
  steps: StepSection[];
  legacy_id: number | null;
  featured_order: number | null;
}
