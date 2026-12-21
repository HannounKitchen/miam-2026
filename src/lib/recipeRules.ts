/** Ce qui manque pour publier : titre, ingrédients, étapes, difficulté, au moins un temps, au moins une catégorie. */
export function missingForPublish(i: {
  title: string;
  difficulty: string;
  servings: number | null;
  prepMin: number;
  cookMin: number;
  restMin: number;
  categories: string[];
  ings: { rows: { text: string }[] }[];
  steps: { rows: { text: string }[] }[];
}): string[] {
  const out: string[] = [];
  if (!i.title.trim()) out.push("le titre");
  if (!i.ings.some((g) => g.rows.some((r) => r.text.trim()))) out.push("au moins un ingrédient");
  if (!i.steps.some((g) => g.rows.some((r) => r.text.trim()))) out.push("au moins une étape");
  if (!i.difficulty) out.push("la difficulté");
  if (!i.servings || i.servings < 1) out.push("le nombre de portions");
  if (!(i.prepMin > 0 || i.cookMin > 0 || i.restMin > 0)) out.push("au moins un temps (préparation, cuisson ou repos)");
  if (i.categories.length === 0) out.push("au moins une catégorie");
  return out;
}

