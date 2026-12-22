import type { IngredientSection, StepSection } from "@/lib/types";

/** Recette de la base → valeurs de départ de l'éditeur (modération), et résumé des modifications pour l'e-mail. */
export type IRow = {
  id: number;
  text: string;
  note?: string | null;
  photo?: string | null;
  link?: { slug: string; title: string; title_he?: string | null; url?: string } | null;
};
export type IGroup = { id: number; name: string; rows: IRow[] };
export type ITime = { h: string; m: string };
export type EditorInitial = {
  id: string;
  title: string;
  desc: string;
  prep: ITime;
  cook: ITime;
  rest: ITime;
  servings: string;
  difficulty: "easy" | "medium" | "hard";
  categories: string[];
  fetes: string[];
  origins: string[];
  tip: string;
  aliases?: string;
  photo: string | null;
  ings: IGroup[];
  steps: IGroup[];
};

type RecipeRow = {
  id: string;
  title_fr: string;
  description_fr: string | null;
  tip_fr: string | null;
  prep_time_min: number | null;
  cook_time_min: number | null;
  rest_time_min: number | null;
  servings: number | null;
  difficulty: string | null;
  cover_image: string | null;
  ingredients: IngredientSection[] | null;
  steps: StepSection[] | null;
};

const toTime = (min: number | null): ITime =>
  !min ? { h: "", m: "" } : { h: min >= 60 ? String(Math.floor(min / 60)) : "", m: min % 60 ? String(min % 60) : "" };

const hasDe = /^(de |d['’]|du |des )/i;
const startsVowel = /^([aeiouyàâäéèêëîïôöùûüœ]|h(?!aricot|areng|omard|oumous|ummus|arissa))/i;

/** « 200 » + « g » + « farine » → « 200 g de farine » (le parseur de l'éditeur retire ce « de » à l'enregistrement). */
export function ingredientText(it: { quantity: string; unit: string; name_fr: string }): string {
  const q = (it.quantity ?? "").trim();
  const u = (it.unit ?? "").trim();
  const n = (it.name_fr ?? "").trim();
  if (!q) return n;
  const glue = (u || /(peu|gouttes?|pincées?|poignées?|traits?)\s*$/i.test(q)) && !hasDe.test(n) ? (startsVowel.test(n) ? "d'" : "de ") : "";
  return [q, u].filter(Boolean).join(" ") + " " + glue + n;
}

export function recipeToInitial(r: RecipeRow, cats: { slug: string; type: string }[]): EditorInitial {
  let id = 1000;
  const ings: IGroup[] = (r.ingredients ?? []).map((g) => ({
    id: id++,
    name: g.section_fr ?? "",
    rows: (g.items ?? []).map((it) => ({ id: id++, text: ingredientText(it), note: it.notes_fr ? it.notes_fr : null })),
  }));
  const steps: IGroup[] = (r.steps ?? []).map((g) => ({
    id: id++,
    name: g.section_fr ?? "",
    rows: (g.items ?? []).map((it) => ({
      id: id++,
      text: (it.title_fr || it.text_fr || "").trim(),
      note: it.title_fr && it.text_fr ? it.text_fr.trim() : null,
      photo: it.image || null,
      link: it.link ?? null,
    })),
  }));
  const d = (r.difficulty ?? "").toLowerCase();
  return {
    id: r.id,
    title: r.title_fr,
    desc: r.description_fr ?? "",
    prep: toTime(r.prep_time_min),
    cook: toTime(r.cook_time_min),
    rest: toTime(r.rest_time_min),
    servings: r.servings ? String(r.servings) : "",
    difficulty: d.startsWith("diff") ? "hard" : d.startsWith("moy") ? "medium" : "easy",
    categories: cats.filter((c) => c.type === "course").map((c) => c.slug),
    fetes: cats.filter((c) => c.type === "holiday").map((c) => c.slug),
    origins: cats.filter((c) => c.type === "origin").map((c) => c.slug),
    tip: r.tip_fr ?? "",
    photo: r.cover_image && !r.cover_image.includes("photo-a-venir") ? r.cover_image : null,
    ings: ings.length ? ings : [{ id: id++, name: "", rows: [{ id: id++, text: "" }] }],
    steps: steps.length ? steps : [{ id: id++, name: "", rows: [{ id: id++, text: "" }] }],
  };
}

const flat = (gs: IGroup[]) => gs.flatMap((g) => g.rows.map((r) => r.text.trim())).filter(Boolean);
const mins = (t: ITime) => (parseInt(t.h || "0", 10) || 0) * 60 + (parseInt(t.m || "0", 10) || 0);
const fmtMin = (n: number) => (n ? (n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? " " + (n % 60) : ""}` : `${n} min`) : "non indiqué");

/** Liste lisible des modifications faites par l'admin (pour l'e-mail à l'auteur). */
export function describeChanges(before: EditorInitial, after: Omit<EditorInitial, "id" | "photo"> & { photo?: string | null }): string[] {
  const out: string[] = [];
  if (before.title.trim() !== after.title.trim()) out.push(`Titre : « ${before.title} » → « ${after.title} »`);
  if (before.desc.trim() !== after.desc.trim()) out.push("Description modifiée");
  if (mins(before.prep) !== mins(after.prep)) out.push(`Préparation : ${fmtMin(mins(before.prep))} → ${fmtMin(mins(after.prep))}`);
  if (mins(before.cook) !== mins(after.cook)) out.push(`Cuisson : ${fmtMin(mins(before.cook))} → ${fmtMin(mins(after.cook))}`);
  if (mins(before.rest) !== mins(after.rest)) out.push(`Repos : ${fmtMin(mins(before.rest))} → ${fmtMin(mins(after.rest))}`);
  if (before.servings !== after.servings) out.push(`Portions : ${before.servings || "—"} → ${after.servings || "—"}`);
  if (before.difficulty !== after.difficulty) out.push("Difficulté modifiée");
  const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
  if (!sameSet(before.categories, after.categories) || !sameSet(before.fetes, after.fetes) || !sameSet(before.origins, after.origins))
    out.push("Catégories, fêtes ou origines modifiées");
  const lines = (label: string, a: string[], b: string[]) => {
    const removed = a.filter((x) => !b.includes(x));
    const added = b.filter((x) => !a.includes(x));
    removed.slice(0, 6).forEach((x) => out.push(`${label} retiré : ${x}`));
    added.slice(0, 6).forEach((x) => out.push(`${label} ajouté ou reformulé : ${x}`));
    if (removed.length > 6 || added.length > 6) out.push(`${label} : d'autres lignes ont changé`);
  };
  lines("Ingrédient", flat(before.ings), flat(after.ings));
  lines("Étape", flat(before.steps), flat(after.steps));
  const notes = (gs: IGroup[]) => gs.flatMap((g) => g.rows.map((r) => (r.note ?? "").trim())).join("\u0001");
  if (notes(before.steps) !== notes(after.steps)) out.push("Notes d'étapes modifiées");
  if (before.tip.trim() !== after.tip.trim()) out.push("Astuce modifiée");
  if ((before.photo ?? "") !== (after.photo ?? "")) out.push("Photo principale modifiée");
  return out;
}
