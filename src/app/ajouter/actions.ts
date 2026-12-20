"use server";

import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { estimateNutrition } from "@/lib/nutrition";
import type { IngredientSection, StepSection } from "@/lib/types";
import { ingredientText } from "@/lib/editorInitial";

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
  difficulty: "easy" | "medium" | "hard";
  categories: string[];
  fetes: string[];
  origins: string[];
  tip: string;
  cover: string | null;
  ings: { name: string; rows: { text: string; note: string }[] }[];
  steps: {
    name: string;
    rows: { text: string; photo: string | null; link: { slug: string; title: string } | null }[];
  }[];
};

export type SaveResult =
  | { ok: true; id: string; slug: string; status: string }
  | { ok: false; error: string };

const UNITS =
  "kg|g|mg|l|dl|cl|ml|cuill[eè]res?\\s+à\\s+soupe|cuill[eè]res?\\s+à\\s+caf[eé]|c\\.?\\s*à\\s*soupe|c\\.?\\s*à\\s*caf[eé]|c\\.?\\s*à\\s*s\\.?|c\\.?\\s*à\\s*c\\.?|cs|cc|càs|càc|pinc[ée]es?|sachets?|bo[iî]tes?|tranches?|gousses?|brins?|bottes?|verres?|tasses?|pots?|feuilles?|morceaux?";
const RE_ING = new RegExp(
  `^\\s*(\\d+(?:[.,]\\d+)?(?:\\s*/\\s*\\d+)?|\\d+\\s*à\\s*\\d+)\\s*(${UNITS})?(?!\\p{L})\\.?\\s*(?:de\\s+|d['’]\\s*|du\\s+|des\\s+)?(.*)$`,
  "iu",
);

/** « 200 g de farine » → { quantity: "200", unit: "g", name: "farine" } ; sans nombre → tout dans le nom. */
function parseIngredient(text: string, note: string) {
  const t = text.trim();
  const m = t.match(RE_ING);
  const base = m && m[3].trim() ? { quantity: m[1].replace(/\s+/g, ""), unit: (m[2] ?? "").trim(), name: m[3].trim() } : { quantity: "", unit: "", name: t };
  return {
    quantity: base.quantity,
    unit: base.unit,
    name_fr: base.name,
    name_he: "",
    notes_fr: note.trim(),
    notes_he: "",
  };
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "recette";

const DIFF = { easy: "facile", medium: "moyen", hard: "difficile" } as const;

export async function saveRecipe(input: SaveInput, skipLog = false): Promise<SaveResult> {
  const account = await getAccount();
  if (!account) return { ok: false, error: "auth" };
  const title = input.title.trim().slice(0, 140);
  if (!title) return { ok: false, error: "title" };

  const admin = isAdmin(account);
  const status =
    input.intent === "draft" ? "draft" : input.intent === "mine" ? "private" : input.intent === "mod" ? "pending" : "published";
  if (status === "published" && !admin) return { ok: false, error: "forbidden" };

  const sb = await createClient();

  // Recette existante : on garde ce que l'éditeur ne montre pas (traductions hébreu, notes d'étapes, quantités d'origine).
  type OldRow = {
    title_fr: string;
    description_fr: string | null;
    tip_fr: string | null;
    status: string;
    ingredients: IngredientSection[] | null;
    steps: StepSection[] | null;
  };
  let old = null as OldRow | null;
  if (input.id) {
    const o = await sb
      .from("recipes")
      .select("title_fr,description_fr,tip_fr,status,ingredients,steps")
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
      void gi;
      return {
        section_fr: g.name.trim(),
        section_he: oldSec?.section_he ?? "",
        items: g.rows
          .filter((r) => r.text.trim())
          .map((r) => {
            const text = r.text.trim();
            const hit = oldIngItems.find((it) => !usedIng.has(it) && ingredientText(it).trim() === text);
            if (hit) {
              usedIng.add(hit);
              const same = r.note.trim() === (hit.notes_fr ?? "").trim();
              return { ...hit, notes_fr: r.note.trim(), notes_he: same ? hit.notes_he ?? "" : "" };
            }
            return parseIngredient(r.text, r.note);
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
            if (!base) {
              return {
                title_fr: "",
                title_he: "",
                text_fr: t,
                text_he: "",
                image: r.photo ?? "",
                ...(r.link ? { link: r.link } : {}),
              };
            }
            const item = { ...rest, image: r.photo ?? "", ...(r.link ? { link: r.link } : {}) } as OldStep;
            if (edited) {
              if (base.title_fr) {
                item.title_fr = t;
                item.title_he = "";
              } else {
                item.text_fr = t;
                item.text_he = "";
              }
            }
            return item;
          }),
      };
    })
    .filter((g) => g.items.length > 0);

  const nutri = estimateNutrition(ingredients, input.servings);

  const row = {
    title_fr: title,
    description_fr: input.desc.trim() || null,
    tip_fr: input.tip.trim() || null,
    prep_time_min: input.prepMin || null,
    cook_time_min: input.cookMin || null,
    rest_time_min: input.restMin || null,
    servings: input.servings && input.servings > 0 ? input.servings : null,
    difficulty: DIFF[input.difficulty] ?? "moyen",
    calories: nutri?.kcal ?? null,
    protein: nutri?.protein ?? null,
    ingredients,
    steps,
    cover_image: input.cover,
    status,
    ...(status === "published" && old?.status !== "published" ? { published_at: new Date().toISOString() } : {}),
    // texte français modifié → l'ancienne traduction n'est plus valable (retour au français jusqu'à retraduction)
    ...(old && old.title_fr !== title ? { title_he: null } : {}),
    ...(old && (old.description_fr ?? "") !== (input.desc.trim() || "") ? { description_he: null } : {}),
    ...(old && (old.tip_fr ?? "") !== (input.tip.trim() || "") ? { tip_he: null } : {}),
  };

  let id = input.id ?? null;
  let slug = "";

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

  if (status === "published" && !skipLog) await logActivity(sb, account, "published", { id: id as string, title });

  return { ok: true, id: id as string, slug, status };
}
