"use server";

import { normalizeAliases } from "@/lib/aliases";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { estimateNutrition } from "@/lib/nutrition";
import type { IngredientSection, StepSection } from "@/lib/types";
import { ingredientText } from "@/lib/editorInitial";
import { parseIngredient } from "@/lib/ingredientParse";
import { missingForPublish } from "@/lib/recipeRules";
import { frSig, hebrewComplete, outAsIn, polishFits, polishIn, type PolishOut } from "@/lib/aiPolish";

export type Intent = "draft" | "mine" | "mod" | "all";

export type SaveInput = {
  id?: string | null;
  intent: Intent;
  title: string;
  desc: string;
  prepMin: number;
  cookMin: number;
  restMin: number;
  servings: number | null;
  difficulty: "easy" | "medium" | "hard" | "";
  categories: string[];
  fetes: string[];
  origins: string[];
  tip: string;
  aliases?: string;
  /** Résultat de « Corriger, traduire et calculer » : hébreu + nutrition, valable seulement si le français enregistré est celui corrigé par l'IA. */
  ai?: PolishOut | null;
  /** Modification d'une recette en ligne sans IA : les blocs modifiés gardent leur ancien hébreu (pas à jour, mais présent). */
  keepHe?: boolean;
  cover: string | null;
  ings: { name: string; rows: { text: string; note: string }[] }[];
  steps: {
    name: string;
    rows: { text: string; note?: string; photo: string | null; link: { slug: string; title: string; title_he?: string | null; url?: string } | null }[];
  }[];
};

export type SaveResult =
  | { ok: true; id: string; slug: string; status: string; heOk?: boolean }
  | { ok: false; error: string };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "recette";

const DIFF = { easy: "facile", medium: "moyen", hard: "difficile" } as const;

function cleanLink<T extends { slug: string; title: string; title_he?: string | null; url?: string }>(l: T | null | undefined): T | null {
  if (!l) return null;
  if (l.url !== undefined && l.url !== "") {
    // lien externe : uniquement http(s)
    if (!/^https?:\/\/[^\s]+$/i.test(l.url)) return null;
    return { ...l, slug: "", url: l.url };
  }
  const { url: _u, ...rest } = l;
  void _u;
  return l.slug ? (rest as unknown as T) : null;
}

/** Nouvelle recette abandonnée : supprime son brouillon créé par l'aperçu (admin, brouillons seulement). */
export async function discardDraft(id: string): Promise<boolean> {
  const account = await getAccount();
  if (!account || !isAdmin(account) || !id) return false;
  const sb = await createClient();
  const r = await sb.from("recipes").delete().eq("id", id).eq("status", "draft");
  return !r.error;
}

export async function saveRecipe(input: SaveInput, skipLog = false, mode?: "preview"): Promise<SaveResult> {
  const account = await getAccount();
  if (!account) return { ok: false, error: "auth" };
  const title = input.title.trim().slice(0, 140);
  if (!title) return { ok: false, error: "title" };

  const admin = isAdmin(account);
  const status =
    input.intent === "draft" ? "draft" : input.intent === "mine" ? "private" : input.intent === "mod" ? "pending" : "published";
  if (status === "published" && !admin) return { ok: false, error: "forbidden" };
  if (status === "published" && missingForPublish(input).length) return { ok: false, error: "incomplete" };
  // proposer une recette à la modération : la photo est obligatoire (pas pour soi-même ni pour un brouillon)
  if (status === "pending" && (!input.cover || input.cover.includes("photo-a-venir"))) return { ok: false, error: "photo" };

  const sb = await createClient();

  // Recette existante : on garde ce que l'éditeur ne montre pas (traductions hébreu, notes d'étapes, quantités d'origine).
  type OldRow = {
    title_fr: string;
    description_fr: string | null;
    tip_fr: string | null;
    status: string;
    ingredients: IngredientSection[] | null;
    steps: StepSection[] | null;
    calories: number | null;
    protein: number | null;
    servings: number | null;
    title_he: string | null;
    description_he: string | null;
    tip_he: string | null;
  };
  let old = null as OldRow | null;
  if (input.id) {
    const o = await sb
      .from("recipes")
      .select("title_fr,description_fr,tip_fr,status,ingredients,steps,calories,protein,servings,title_he,description_he,tip_he")
      .eq("id", input.id)
      .maybeSingle();
    old = (o.data as OldRow | null) ?? null;
    // une recette déjà en ligne ne se modifie pas par ce chemin sans être admin (sinon elle échapperait à la modération)
    if (old?.status === "published" && !admin) return { ok: false, error: "forbidden" };
  }

  const oldIngItems = (old?.ingredients ?? []).flatMap((g) => g.items ?? []);
  const usedIng = new Set<unknown>();
  const ingredients: IngredientSection[] = input.ings
    .map((g, gi) => {
      const oldSec = (old?.ingredients ?? []).find((x) => (x.section_fr ?? "").trim() === g.name.trim() && g.name.trim()) ?? null;
      return {
        section_fr: g.name.trim(),
        section_he: oldSec?.section_he ?? "",
        items: g.rows
          .filter((r) => r.text.trim())
          .map((r, ri2) => {
            const text = r.text.trim();
            const hit = oldIngItems.find((it) => !usedIng.has(it) && ingredientText(it).trim() === text);
            if (hit) {
              usedIng.add(hit);
              const same = r.note.trim() === (hit.notes_fr ?? "").trim();
              return { ...hit, notes_fr: r.note.trim(), notes_he: same || input.keepHe ? hit.notes_he ?? "" : "" };
            }
            const parsed = parseIngredient(r.text, r.note);
            if (input.keepHe && old) {
              // ingrédient modifié : il garde la traduction de l'ancien (même nom, sinon même position)
              const stillThere = (it: (typeof oldIngItems)[number]) => input.ings.some((gg) => gg.rows.some((rr) => rr.text.trim() === ingredientText(it).trim()));
              const pos = (old.ingredients ?? [])[gi]?.items?.[ri2];
              const cand =
                oldIngItems.find((it) => !usedIng.has(it) && it.name_fr === parsed.name_fr) ??
                (pos && !usedIng.has(pos) && !stillThere(pos) ? pos : undefined);
              if (cand) {
                usedIng.add(cand);
                return { ...parsed, name_he: cand.name_he ?? "", notes_he: cand.notes_he ?? "" };
              }
            }
            return parsed;
          }),
      };
    })
    .filter((g) => g.items.length > 0);

  // Étapes : l'éditeur montre « titre sinon texte » ; la note (texte) des étapes à deux champs est conservée.
  type OldStep = StepSection["items"][number];
  const instr = (it: OldStep) => (it.title_fr || it.text_fr || "").trim();
  const oldSteps = old?.steps ?? [];
  const usedStep = new Set<unknown>();
  const matched: (OldStep | null)[][] = input.steps.map((g) =>
    g.rows.map((r) => {
      const t = r.text.trim();
      if (!t) return null;
      const hit = oldSteps.flatMap((x) => x.items ?? []).find((it) => !usedStep.has(it) && instr(it) === t);
      if (hit) usedStep.add(hit);
      return hit ?? null;
    }),
  );
  const steps = input.steps
    .map((g, si) => {
      const oldSec = oldSteps.find((x) => (x.section_fr ?? "").trim() === g.name.trim() && g.name.trim()) ?? null;
      return {
        section_fr: g.name.trim(),
        section_he: oldSec?.section_he ?? "",
        items: g.rows
          .map((r, ri) => ({ r, ri }))
          .filter(({ r }) => r.text.trim())
          .map(({ r, ri }) => {
            const t = r.text.trim();
            const exact = matched[si][ri];
            let base: OldStep | null = exact;
            let edited = false;
            if (!base) {
              const pos = oldSteps[si]?.items?.[ri];
              const stillThere = input.steps.some((gg) => gg.rows.some((rr) => rr.text.trim() === instr(pos ?? ({} as OldStep))));
              if (pos && !usedStep.has(pos) && !stillThere) {
                usedStep.add(pos);
                base = pos;
                edited = true;
              }
            }
            const { link: _l, ...rest } = (base ?? {}) as OldStep & { link?: unknown };
            void _l;
            const note = (r.note ?? "").trim();
            if (!base) {
              return {
                title_fr: note ? t : "",
                title_he: "",
                text_fr: note ? note : t,
                text_he: "",
                image: r.photo ?? "",
                ...(cleanLink(r.link) ? { link: cleanLink(r.link) } : {}),
              };
            }
            const item = { ...rest, image: r.photo ?? "", ...(cleanLink(r.link) ? { link: cleanLink(r.link) } : {}) } as OldStep;
            if (edited) {
              if (base.title_fr) {
                item.title_fr = t;
                if (!input.keepHe) item.title_he = "";
              } else {
                item.text_fr = t;
                if (!input.keepHe) item.text_he = "";
              }
            }
            // Note de l'étape : stockée dans text_* quand l'instruction est dans title_*
            if (item.title_fr) {
              if ((item.text_fr ?? "").trim() !== note) {
                item.text_fr = note;
                if (!input.keepHe) item.text_he = "";
              }
            } else if (note) {
              // l'instruction était dans text_* : elle passe en titre, la note prend la place du texte
              item.title_fr = item.text_fr;
              item.title_he = item.text_he;
              item.text_fr = note;
              if (!input.keepHe) item.text_he = "";
            }
            return item;
          }),
      };
    })
    .filter((g) => g.items.length > 0);

  // Hébreu + nutrition issus de l'IA (seulement si le français enregistré est exactement celui qu'elle a corrigé)
  let aiNutri: { kcal: number; protein: number } | null = null;
  let aiHe: { title: string; desc: string; tip: string } | null = null;
  const pin = polishIn({ title, desc: input.desc, tip: input.tip, servings: input.servings, ings: input.ings, steps: input.steps });
  if (input.ai && polishFits(input.ai, pin) && frSig(pin) === frSig(outAsIn(input.ai, input.servings))) {
    const ai = input.ai;
    const t = (v: unknown) => (typeof v === "string" ? v.trim() : "");
    ingredients.forEach((g, i) => {
      g.section_he = t(ai.ings[i].name_he);
      g.items.forEach((it, j) => {
        const x = ai.ings[i].rows[j];
        it.name_he = t(x.name_he);
        it.notes_he = t(x.note_he);
      });
    });
    steps.forEach((g, i) => {
      g.section_he = t(ai.steps[i].name_he);
      g.items.forEach((it, j) => {
        const x = ai.steps[i].rows[j];
        if (it.title_fr) {
          it.title_he = t(x.text_he);
          it.text_he = t(x.note_he);
        } else {
          it.title_he = "";
          it.text_he = t(x.text_he);
        }
      });
    });
    aiHe = { title: t(ai.title_he), desc: t(ai.desc_he), tip: t(ai.tip_he) };
    if (typeof ai.calories === "number" && typeof ai.protein === "number" && ai.calories >= 0 && ai.protein >= 0) {
      aiNutri = { kcal: Math.round(ai.calories), protein: Math.round(ai.protein) };
    }
  }

  // Calories/protéines : on garde les valeurs déjà enregistrées (par exemple calculées par l'IA) tant que les ingrédients et les portions n'ont pas changé
  const sig = (secs: IngredientSection[] | null) => JSON.stringify((secs ?? []).map((g) => g.items.map((i) => [i.quantity, i.unit, i.name_fr])));
  const sameIngs = !!old && sig(old.ingredients) === sig(ingredients);
  const keepNutri = sameIngs && old?.calories != null && old?.protein != null && !!input.servings && old?.servings === input.servings;
  const nutri = aiNutri ?? (keepNutri ? { kcal: old!.calories as number, protein: old!.protein as number } : estimateNutrition(ingredients, input.servings));

  const row = {
    title_fr: title,
    description_fr: input.desc.trim() || null,
    tip_fr: input.tip.trim() || null,
    prep_time_min: input.prepMin || null,
    cook_time_min: input.cookMin || null,
    rest_time_min: input.restMin || null,
    servings: input.servings && input.servings > 0 ? input.servings : null,
    difficulty: (input.difficulty && DIFF[input.difficulty]) || "moyen",
    calories: nutri?.kcal ?? null,
    protein: nutri?.protein ?? null,
    ingredients,
    steps,
    // sans photo : l'image « Photo à venir » du site se met automatiquement
    cover_image: input.cover || "/photo-a-venir.svg",
    status,
    ...(status === "published" && old?.status !== "published" ? { published_at: new Date().toISOString() } : {}),
    // texte français modifié → l'ancienne traduction n'est plus valable (retour au français jusqu'à retraduction)
    ...(old && !input.keepHe && old.title_fr !== title ? { title_he: null } : {}),
    ...(old && !input.keepHe && (old.description_fr ?? "") !== (input.desc.trim() || "") ? { description_he: null } : {}),
    ...(old && !input.keepHe && (old.tip_fr ?? "") !== (input.tip.trim() || "") ? { tip_he: null } : {}),
    ...(aiHe ? { title_he: aiHe.title || null, description_he: aiHe.desc || null, tip_he: aiHe.tip || null } : {}),
  };

  // Jamais de publication sans version hébreu complète (titre, description, astuce, ingrédients, étapes)
  const same = (a: string | null | undefined, b: string | null | undefined) => (a ?? "") === (b ?? "");
  const reuse = !!input.keepHe && !aiHe;
  const okHe = hebrewComplete({
    title_fr: title,
    title_he: aiHe ? aiHe.title : old && (reuse || same(old.title_fr, title)) ? old.title_he : null,
    description_fr: row.description_fr,
    description_he: aiHe ? aiHe.desc : old && (reuse || same(old.description_fr, row.description_fr)) ? old.description_he : null,
    tip_fr: row.tip_fr,
    tip_he: aiHe ? aiHe.tip : old && (reuse || same(old.tip_fr, row.tip_fr)) ? old.tip_he : null,
    ingredients,
    steps: steps as unknown as StepSection[],
  });
  if (status === "published" && !okHe) return { ok: false, error: "hebrew" };

  let id = input.id ?? null;
  let slug = "";

  if (mode === "preview" && id) {
    // Aperçu d'une recette existante : la version en cours d'écriture est gardée à part, la recette publiée ne bouge pas
    const { status: _st, ...payload } = row;
    void _st;
    const up = await sb.from("recipe_previews").upsert({ recipe_id: id, payload, updated_at: new Date().toISOString() });
    if (up.error) return { ok: false, error: "preview" };
    const cur = await sb.from("recipes").select("slug,status").eq("id", id).maybeSingle();
    if (!cur.data) return { ok: false, error: "save" };
    return { ok: true, id, slug: cur.data.slug as string, status: cur.data.status as string, heOk: okHe };
  }

  if (id) {
    const upd = await sb.from("recipes").update(row).eq("id", id).select("id,slug,status").maybeSingle();
    if (upd.error || !upd.data) return { ok: false, error: "save" };
    slug = upd.data.slug;
  } else {
    // slug unique : titre, puis -2, -3… si déjà pris
    const base = slugify(title);
    slug = base;
    for (let n = 2; n < 40; n++) {
      const hit = await sb.from("recipes").select("id").eq("slug", slug).maybeSingle();
      if (!hit.data) break;
      slug = `${base}-${n}`;
    }
    const ins = await sb
      .from("recipes")
      .insert({ ...row, slug, author_id: account.id })
      .select("id,slug,status")
      .single();
    if (ins.error || !ins.data) return { ok: false, error: "save" };
    id = ins.data.id as string;
    slug = ins.data.slug as string;
  }

  // Catégories : plat + fêtes + origines (les slugs inconnus sont ignorés)
  const wanted = [...input.categories, ...input.fetes, ...input.origins].filter(Boolean);
  if (wanted.length) {
    const cats = await sb.from("categories").select("id,slug").in("slug", wanted);
    await sb.from("recipe_categories").delete().eq("recipe_id", id);
    const links = (cats.data ?? []).map((c) => ({ recipe_id: id as string, category_id: c.id as string }));
    if (links.length) await sb.from("recipe_categories").insert(links);
  }

  // Autres orthographes (recherche) : écrites à part pour que l'enregistrement marche même avant la migration 0019
  if (input.aliases !== undefined) {
    await sb.from("recipes").update({ search_aliases: normalizeAliases(input.aliases) || null }).eq("id", id as string);
  }

  if (status === "published" && !skipLog) await logActivity(sb, account, "published", { id: id as string, title });

  return { ok: true, id: id as string, slug, status };
}
