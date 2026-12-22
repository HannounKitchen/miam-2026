import type { IngredientSection, StepSection } from "@/lib/types";

// ---------------------------------------------------------------------------
// « Corriger, traduire et calculer » : l'IA travaille sur le CONTENU DE L'ÉDITEUR (avant enregistrement),
// pour que la publication ne puisse jamais se faire sans version hébreu à jour.
// ---------------------------------------------------------------------------

export type PolishIn = {
  title: string;
  desc: string;
  tip: string;
  servings: number | null;
  ings: { name: string; rows: { text: string; note: string }[] }[];
  steps: { name: string; rows: { text: string; note: string }[] }[];
};

export type PolishOut = {
  title: string;
  desc: string;
  tip: string;
  title_he: string;
  desc_he: string;
  tip_he: string;
  ings: { name: string; name_he: string; rows: { text: string; note: string; name_he: string; note_he: string }[] }[];
  steps: { name: string; name_he: string; rows: { text: string; note: string; text_he: string; note_he: string }[] }[];
  calories: number | null;
  protein: number | null;
  corrections: string[];
};

type Rowish = { text: string; note?: string | null };
type Groupish = { name: string; rows: Rowish[] };

/** Ne garde que les lignes remplies et les sections qui en ont : exactement ce que l'enregistrement conserve. */
export function polishIn(x: { title: string; desc: string; tip: string; servings: number | null; ings: Groupish[]; steps: Groupish[] }): PolishIn {
  const keep = (gs: Groupish[]) =>
    gs
      .map((g) => ({ name: g.name.trim(), rows: g.rows.filter((r) => r.text.trim()).map((r) => ({ text: r.text.trim(), note: (r.note ?? "").trim() })) }))
      .filter((g) => g.rows.length > 0);
  return { title: x.title.trim(), desc: x.desc.trim(), tip: x.tip.trim(), servings: x.servings, ings: keep(x.ings), steps: keep(x.steps) };
}

/** Empreinte du français : lie le résultat de l'IA au texte exact enregistré (toute modification ensuite l'invalide). */
export function frSig(p: PolishIn): string {
  return JSON.stringify([p.title, p.desc, p.tip, p.ings.map((g) => [g.name, g.rows.map((r) => [r.text, r.note])]), p.steps.map((g) => [g.name, g.rows.map((r) => [r.text, r.note])])]);
}

/** Le texte français que l'IA a renvoyé, sous la même forme. */
export function outAsIn(o: PolishOut, servings: number | null): PolishIn {
  return {
    title: o.title.trim(),
    desc: o.desc.trim(),
    tip: o.tip.trim(),
    servings,
    ings: o.ings.map((g) => ({ name: g.name.trim(), rows: g.rows.map((r) => ({ text: r.text.trim(), note: r.note.trim() })) })),
    steps: o.steps.map((g) => ({ name: g.name.trim(), rows: g.rows.map((r) => ({ text: r.text.trim(), note: r.note.trim() })) })),
  };
}

/** Mêmes sections, mêmes nombres de lignes que l'entrée. */
export function polishFits(o: PolishOut, i: PolishIn): boolean {
  const same = (a: { rows: unknown[] }[], b: { rows: unknown[] }[]) => a.length === b.length && a.every((g, k) => g.rows.length === b[k].rows.length);
  return same(o.ings, i.ings) && same(o.steps, i.steps);
}

const str = { type: "string" } as const;
const rowS = (extra: string[]) => ({
  type: "object",
  additionalProperties: false,
  required: ["text", "note", ...extra],
  properties: { text: str, note: str, ...Object.fromEntries(extra.map((k) => [k, str])) },
});
const grp = (extra: string[]) => ({
  type: "array",
  items: {
    type: "object",
    additionalProperties: false,
    required: ["name", "name_he", "rows"],
    properties: { name: str, name_he: str, rows: { type: "array", items: rowS(extra) } },
  },
});
export const POLISH_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "desc", "tip", "title_he", "desc_he", "tip_he", "ings", "steps", "nutri_rows", "corrections"],
  properties: {
    title: str,
    desc: str,
    tip: str,
    title_he: str,
    desc_he: str,
    tip_he: str,
    ings: grp(["name_he", "note_he"]),
    steps: grp(["text_he", "note_he"]),
    nutri_rows: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["ingredient", "grams", "kcal100", "prot100"],
        properties: { ingredient: str, grams: { type: "number" }, kcal100: { type: "number" }, prot100: { type: "number" } },
      },
    },
    corrections: { type: "array", items: str },
  },
} as const;

export const POLISH_SYSTEM = `Tu es le relecteur et traducteur du site de recettes « Hannoun's Kitchen » (cuisine familiale française, séfarade, ashkénaze et du Moyen-Orient ; recettes casher).
On te donne une recette écrite en français (JSON : titre, description, astuce, nombre de portions, sections d'ingrédients et d'étapes). Tu renvoies le JSON demandé, avec exactement les mêmes sections et le même nombre de lignes, dans le même ordre :

1. LE FRANÇAIS CORRIGÉ ET UNIFORMISÉ (champs title, desc, tip, name, text, note) :
   - Corrige les fautes d'orthographe, de grammaire, de conjugaison, d'accord, de ponctuation et de frappe, y compris dans les noms d'ingrédients et leurs notes (ex. « farrine » → « farine »).
   - Reformule toute phrase maladroite, confuse, incomplète ou qui n'a pas vraiment de sens, pour qu'elle soit claire, correcte et naturelle, en gardant exactement la même idée et les mêmes gestes. Une phrase déjà claire n'est pas réécrite.
   - Uniformise toute la recette : une seule forme verbale pour toutes les étapes (celle qui domine ; à défaut l'infinitif), une majuscule en début de phrase et un point final dans les étapes, pas de majuscule ni de point final dans les noms d'ingrédients, écriture homogène des unités et des nombres (g, kg, ml, cl, l, °C, « 180 °C », « 15 min »), mêmes termes pour la même chose, ponctuation et espaces corrects (un seul espace entre les mots, aucun espace avant « , » et « . », un espace après).
   - Ne change jamais les quantités, les températures, les durées ni les ingrédients eux-mêmes ; n'ajoute aucune information, n'en retire aucune.
   - Pas de gras, pas de markdown, pas de listes à puces. Un champ vide reste vide.
2. L'HÉBREU : traduction naturelle, en hébreu courant de cuisine (pas mot à mot), de chaque champ français corrigé : title_he, desc_he, tip_he, name_he des sections, et pour chaque ligne :
   - ingrédient : name_he = le nom de l'ingrédient seulement, SANS la quantité ni l'unité (le site les gère) ; note_he = la note traduite ;
   - étape : text_he = l'instruction traduite ; note_he = la note traduite.
   Garde les noms propres et les termes traditionnels usuels (חלה, טחינה, חמין…). Un champ français vide reste vide en hébreu.
3. LA NUTRITION (champ nutri_rows) : une ligne par ingrédient de la recette, dans l'ordre. Ne calcule aucun total, le site s'en charge. Pour chaque ligne :
   - grams = poids réellement consommé, en grammes, pour toute la recette. Convertis avec soin selon l'aliment : un verre (200 ml) de farine ≈ 110 g, de sucre ≈ 170 g, de noix concassées ≈ 100 g, d'huile ≈ 180 g ; 1 c. à s. d'huile ≈ 13 g ; 1 œuf ≈ 50 g sans coquille. Huile de friture : seulement la part absorbée. Eau de cuisson jetée, marinade non consommée : 0.
   - kcal100 et prot100 = calories et protéines pour 100 g de cet aliment (valeurs des tables de composition, aliment cru ou sec tel que pesé).
   - Si la ligne propose un choix (« A ou B »), prends le premier. Ingrédient sans quantité (sel, « pour servir ») : estime une quantité réaliste.
4. LA LISTE DES CORRECTIONS : une ligne courte par correction ou reformulation faite, au format « avant → après » avec le contexte (ex. « Ingrédient : « farrine » → « farine » », « Étape 1 : « … » → « … » »). Ne liste pas les simples espaces ou majuscules corrigés. Liste vide s'il n'y en a aucune.`;

// ---- Modification d'une recette déjà en ligne : l'IA ne touche qu'aux lignes modifiées -----------------------------
export type PolishBase = {
  title: { fr: string; he: string };
  desc: { fr: string; he: string };
  tip: { fr: string; he: string };
  sections: Record<string, string>; // nom de section FR → HE
  ings: Record<string, { name_he: string; note_he: string }>; // « texte␁note » → hébreu validé
  steps: Record<string, { text_he: string; note_he: string }>;
  ingTexts: string; // empreinte des ingrédients en ligne
  servings: number | null;
  calories: number | null;
  protein: number | null;
};
export const rowKey = (text: string, note: string) => text.trim() + "\u0001" + note.trim();

export const POLISH_DELTA = `

MODE « MODIFICATION RAPIDE » : la recette existe déjà, relue et traduite ; tu ne traites que ce qui vient d'être modifié. L'entrée est {"a_traiter": recette partielle, "contexte_inchange": [textes déjà validés], "nutrition": … ou null}.
- « a_traiter » ne contient que les lignes modifiées ou nouvelles (même structure que d'habitude). Un champ vide n'est pas à traiter : laisse-le vide. Renvoie exactement les mêmes sections et le même nombre de lignes que « a_traiter ».
- « contexte_inchange » sert seulement de repère pour uniformiser le style (forme verbale, majuscules, unités) : ne le renvoie pas, ne le corrige pas, ne le mentionne pas.
- Si « nutrition » est fourni (liste complète des ingrédients et nombre de portions), remplis nutri_rows d'après cette liste complète ; sinon mets une liste vide.
- Les corrections ne concernent que les lignes de « a_traiter ».`;

export type DeltaSplit = {
  reduced: PolishIn;
  ctx: string[];
  top: { title: boolean; desc: boolean; tip: boolean };
  gMap: { ings: number[]; steps: number[] };
  rMap: { ings: number[][]; steps: number[][] };
  nameCh: { ings: boolean[]; steps: boolean[] };
  nutri: { ingredients: string[]; servings: number | null } | null;
  any: boolean;
};
const ingTexts = (p: PolishIn) => JSON.stringify(p.ings.flatMap((g) => g.rows.map((r) => r.text + "|" + r.note)));
export const baseIngTexts = (rows: { text: string; note: string }[]) => JSON.stringify(rows.map((r) => r.text.trim() + "|" + r.note.trim()));

/** Ne garde que ce qui a changé par rapport à la recette en ligne (le reste n'est jamais renvoyé à l'IA). */
export function splitDelta(input: PolishIn, base: PolishBase): DeltaSplit {
  const topCh = (k: "title" | "desc" | "tip") => !!input[k] && (input[k] !== base[k].fr.trim() || !base[k].he.trim());
  const top = { title: topCh("title"), desc: topCh("desc"), tip: topCh("tip") };
  const ctx: string[] = [];
  const kinds = ["ings", "steps"] as const;
  const gMap = { ings: [] as number[], steps: [] as number[] };
  const rMap = { ings: [] as number[][], steps: [] as number[][] };
  const nameCh = { ings: [] as boolean[], steps: [] as boolean[] };
  const red: Record<"ings" | "steps", PolishIn["ings"]> = { ings: [], steps: [] };
  let any = top.title || top.desc || top.tip;
  for (const kind of kinds) {
    const m = kind === "ings" ? base.ings : base.steps;
    input[kind].forEach((g, gi) => {
      const rows: { text: string; note: string }[] = [];
      const idx: number[] = [];
      g.rows.forEach((r, ri) => {
        const b = m[rowKey(r.text, r.note)] as { name_he?: string; text_he?: string } | undefined;
        const he = kind === "ings" ? b?.name_he : b?.text_he;
        if (b && (he ?? "").trim()) ctx.push(r.text);
        else {
          rows.push(r);
          idx.push(ri);
        }
      });
      const nc = !!g.name && !base.sections[g.name];
      if (rows.length || nc) {
        gMap[kind].push(gi);
        rMap[kind].push(idx);
        nameCh[kind].push(nc);
        red[kind].push({ name: nc ? g.name : "", rows });
        any = true;
      }
    });
  }
  const needNutri = input.servings !== base.servings || ingTexts(input) !== base.ingTexts;
  return {
    reduced: { title: top.title ? input.title : "", desc: top.desc ? input.desc : "", tip: top.tip ? input.tip : "", servings: input.servings, ings: red.ings, steps: red.steps },
    ctx,
    top,
    gMap,
    rMap,
    nameCh,
    nutri: needNutri ? { ingredients: input.ings.flatMap((g) => g.rows.map((r) => (r.text + (r.note ? " (" + r.note + ")" : "")))), servings: input.servings } : null,
    any,
  };
}

/** Recolle : lignes inchangées = français tel quel + hébreu validé ; lignes modifiées = réponse de l'IA. */
export function mergeDelta(input: PolishIn, base: PolishBase, s: DeltaSplit, ai: PolishOut): PolishOut {
  const out: PolishOut = {
    title: s.top.title ? ai.title : input.title,
    desc: s.top.desc ? ai.desc : input.desc,
    tip: s.top.tip ? ai.tip : input.tip,
    title_he: s.top.title ? ai.title_he : input.title ? base.title.he.trim() : "",
    desc_he: s.top.desc ? ai.desc_he : input.desc ? base.desc.he.trim() : "",
    tip_he: s.top.tip ? ai.tip_he : input.tip ? base.tip.he.trim() : "",
    ings: [],
    steps: [],
    calories: s.nutri ? ai.calories : base.calories,
    protein: s.nutri ? ai.protein : base.protein,
    corrections: ai.corrections,
  };
  input.ings.forEach((g, gi) => {
    const rg = s.gMap.ings.indexOf(gi);
    const sec = g.name ? (rg >= 0 && s.nameCh.ings[rg] ? { name: ai.ings[rg].name, he: ai.ings[rg].name_he } : { name: g.name, he: base.sections[g.name] ?? "" }) : { name: "", he: "" };
    out.ings.push({
      name: sec.name,
      name_he: sec.he,
      rows: g.rows.map((r, ri) => {
        const pos = rg >= 0 ? s.rMap.ings[rg].indexOf(ri) : -1;
        if (pos >= 0) return ai.ings[rg].rows[pos];
        const b = base.ings[rowKey(r.text, r.note)];
        return { text: r.text, note: r.note, name_he: b.name_he.trim(), note_he: b.note_he.trim() };
      }),
    });
  });
  input.steps.forEach((g, gi) => {
    const rg = s.gMap.steps.indexOf(gi);
    const sec = g.name ? (rg >= 0 && s.nameCh.steps[rg] ? { name: ai.steps[rg].name, he: ai.steps[rg].name_he } : { name: g.name, he: base.sections[g.name] ?? "" }) : { name: "", he: "" };
    out.steps.push({
      name: sec.name,
      name_he: sec.he,
      rows: g.rows.map((r, ri) => {
        const pos = rg >= 0 ? s.rMap.steps[rg].indexOf(ri) : -1;
        if (pos >= 0) return ai.steps[rg].rows[pos];
        const b = base.steps[rowKey(r.text, r.note)];
        return { text: r.text, note: r.note, text_he: b.text_he.trim(), note_he: b.note_he.trim() };
      }),
    });
  });
  return out;
}

/** Remet, pour toute ligne inchangée, le français tel quel et l'hébreu déjà validé (l'IA ne les réécrit jamais). */
export function lockUnchanged(out: PolishOut, input: PolishIn, base: PolishBase): PolishOut {
  const o: PolishOut = JSON.parse(JSON.stringify(out));
  const top = (k: "title" | "desc" | "tip") => {
    const b = base[k];
    if (input[k] === b.fr.trim() && (b.he.trim() || !input[k])) {
      o[k] = input[k];
      o[`${k}_he` as "title_he"] = b.he.trim();
    }
  };
  top("title"); top("desc"); top("tip");
  input.ings.forEach((g, gi) => {
    const og = o.ings[gi];
    const sh = base.sections[g.name];
    if (g.name && sh) { og.name = g.name; og.name_he = sh; }
    g.rows.forEach((r, ri) => {
      const b = base.ings[rowKey(r.text, r.note)];
      if (b && b.name_he.trim()) Object.assign(og.rows[ri], { text: r.text, note: r.note, name_he: b.name_he.trim(), note_he: b.note_he.trim() });
    });
  });
  input.steps.forEach((g, gi) => {
    const og = o.steps[gi];
    const sh = base.sections[g.name];
    if (g.name && sh) { og.name = g.name; og.name_he = sh; }
    g.rows.forEach((r, ri) => {
      const b = base.steps[rowKey(r.text, r.note)];
      if (b && b.text_he.trim()) Object.assign(og.rows[ri], { text: r.text, note: r.note, text_he: b.text_he.trim(), note_he: b.note_he.trim() });
    });
  });
  return o;
}

// ---- Hébreu complet ? (condition pour publier) -----------------------------------------------------------------
type Recipeish = {
  title_fr: string;
  title_he: string | null;
  description_fr: string | null;
  description_he: string | null;
  tip_fr: string | null;
  tip_he: string | null;
  ingredients: IngredientSection[] | null;
  steps: StepSection[] | null;
};
const has = (v: string | null | undefined) => !!(v ?? "").trim();

/** Vrai si chaque texte français non vide a sa traduction hébreu. */
export function hebrewComplete(r: Recipeish): boolean {
  if (has(r.title_fr) && !has(r.title_he)) return false;
  if (has(r.description_fr) && !has(r.description_he)) return false;
  if (has(r.tip_fr) && !has(r.tip_he)) return false;
  for (const g of r.ingredients ?? []) {
    if (has(g.section_fr) && !has(g.section_he)) return false;
    for (const i of g.items ?? []) {
      if (has(i.name_fr) && !has(i.name_he)) return false;
      if (has(i.notes_fr) && !has(i.notes_he)) return false;
    }
  }
  for (const g of r.steps ?? []) {
    if (has(g.section_fr) && !has(g.section_he)) return false;
    for (const s of g.items ?? []) {
      if (has(s.title_fr) && !has(s.title_he)) return false;
      if (has(s.text_fr) && !has(s.text_he)) return false;
    }
  }
  return true;
}

/** Espaces et ponctuation : un seul espace, aucun avant « , » « . » « ) », un après. Appliqué à tout le français renvoyé par l'IA. */
export function tidyText(s: string): string {
  return s
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ +([,.)])/g, "$1")
    .replace(/\( +/g, "(")
    .replace(/([,;])(?=[^\s\d])/g, "$1 ")
    .replace(/ *\n */g, "\n")
    .trim();
}

/** Applique `tidyText` à tout le français du résultat (l'hébreu n'est pas touché). */
export function tidyOut(o: PolishOut): PolishOut {
  const t = tidyText;
  return {
    ...o,
    title: t(o.title),
    desc: t(o.desc),
    tip: t(o.tip),
    ings: o.ings.map((g) => ({ ...g, name: t(g.name), rows: g.rows.map((r) => ({ ...r, text: t(r.text), note: t(r.note) })) })),
    steps: o.steps.map((g) => ({ ...g, name: t(g.name), rows: g.rows.map((r) => ({ ...r, text: t(r.text), note: t(r.note) })) })),
  };
}
