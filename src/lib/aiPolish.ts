import type { IngredientSection, StepSection } from "@/lib/types";

/** Ce que l'IA renvoie pour une recette : français corrigé + hébreu + nutrition. Les tableaux ont la même forme que la recette. */
export type PolishResult = {
  title_fr: string;
  description_fr: string;
  tip_fr: string;
  title_he: string;
  description_he: string;
  tip_he: string;
  ings: { section_fr: string; section_he: string; items: { name_fr: string; notes_fr: string; name_he: string; notes_he: string }[] }[];
  steps: { section_fr: string; section_he: string; items: { title_fr: string; text_fr: string; title_he: string; text_he: string }[] }[];
  calories: number | null;
  protein: number | null;
  corrections: string[];
};

type Src = {
  title_fr: string;
  description_fr: string | null;
  tip_fr: string | null;
  servings: number | null;
  ingredients: IngredientSection[] | null;
  steps: StepSection[] | null;
};

/** Texte français envoyé à l'IA (quantités et unités incluses pour le calcul, mais jamais renvoyées : elles ne sont pas modifiées). */
export function polishInput(r: Src) {
  return {
    title_fr: r.title_fr,
    description_fr: r.description_fr ?? "",
    tip_fr: r.tip_fr ?? "",
    servings: r.servings,
    ings: (r.ingredients ?? []).map((g) => ({
      section_fr: g.section_fr ?? "",
      items: (g.items ?? []).map((i) => ({ quantity: i.quantity ?? "", unit: i.unit ?? "", name_fr: i.name_fr ?? "", notes_fr: i.notes_fr ?? "" })),
    })),
    steps: (r.steps ?? []).map((g) => ({
      section_fr: g.section_fr ?? "",
      items: (g.items ?? []).map((s) => ({ title_fr: s.title_fr ?? "", text_fr: s.text_fr ?? "" })),
    })),
  };
}

const str = { type: "string" } as const;
export const POLISH_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title_fr", "description_fr", "tip_fr", "title_he", "description_he", "tip_he", "ings", "steps", "calories", "protein", "corrections"],
  properties: {
    title_fr: str,
    description_fr: str,
    tip_fr: str,
    title_he: str,
    description_he: str,
    tip_he: str,
    ings: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["section_fr", "section_he", "items"],
        properties: {
          section_fr: str,
          section_he: str,
          items: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["name_fr", "notes_fr", "name_he", "notes_he"],
              properties: { name_fr: str, notes_fr: str, name_he: str, notes_he: str },
            },
          },
        },
      },
    },
    steps: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["section_fr", "section_he", "items"],
        properties: {
          section_fr: str,
          section_he: str,
          items: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["title_fr", "text_fr", "title_he", "text_he"],
              properties: { title_fr: str, text_fr: str, title_he: str, text_he: str },
            },
          },
        },
      },
    },
    calories: { anyOf: [{ type: "integer" }, { type: "null" }] },
    protein: { anyOf: [{ type: "integer" }, { type: "null" }] },
    corrections: { type: "array", items: str },
  },
} as const;

export const POLISH_SYSTEM = `Tu es le relecteur et traducteur du site de recettes « Hannoun's Kitchen » (cuisine familiale française, séfarade, ashkénaze et du Moyen-Orient ; recettes casher).
On te donne une recette écrite en français. Tu renvoies, dans le même ordre et avec exactement les mêmes sections et le même nombre d'ingrédients et d'étapes :

1. LE FRANÇAIS CORRIGÉ : corrige uniquement les fautes d'orthographe, de grammaire, de conjugaison, de ponctuation et de frappe, y compris dans les noms d'ingrédients et leurs notes. Ne change ni le sens, ni le ton, ni le style, ni les quantités, ni les températures, ni les durées. N'ajoute rien, ne retire rien, ne reformule pas ce qui est correct. Une étape ou un ingrédient sans faute est renvoyé tel quel. Pas de gras, pas de markdown.
2. L'HÉBREU : traduction naturelle, en hébreu courant de cuisine (pas mot à mot), de chaque champ français corrigé. Titre, description, astuce, sections, noms d'ingrédients, notes, étapes. Les unités et les quantités ne sont pas dans l'hébreu des ingrédients (le site les gère) : le nom seulement. Garde les noms propres et les termes traditionnels courants (ex. : חלה, טחינה, חמין). Un champ français vide reste vide en hébreu.
3. LA NUTRITION : calories (kcal) et protéines (g) PAR PORTION, estimées à partir des ingrédients, de leurs quantités et du nombre de portions. Entiers. Si le nombre de portions est absent ou illisible, utilise null pour les deux.
4. LA LISTE DES CORRECTIONS : une ligne courte par correction faite, au format « avant → après » avec le contexte (ex. : « Ingrédient : « farrine » → « farine » »). Liste vide s'il n'y en a aucune.

Dans les étapes, « title_fr » est l'instruction quand « text_fr » contient une note, sinon l'instruction est dans « text_fr » et « title_fr » reste vide : respecte exactement cette répartition, pour le français comme pour l'hébreu.`;

/** Vérifie que la réponse a bien la forme de la recette d'origine (mêmes sections, mêmes nombres d'ingrédients et d'étapes). */
export function polishFits(res: PolishResult, r: Src): boolean {
  const ings = r.ingredients ?? [];
  const steps = r.steps ?? [];
  if (res.ings.length !== ings.length || res.steps.length !== steps.length) return false;
  if (!res.ings.every((g, i) => g.items.length === (ings[i].items ?? []).length)) return false;
  if (!res.steps.every((g, i) => g.items.length === (steps[i].items ?? []).length)) return false;
  return true;
}
