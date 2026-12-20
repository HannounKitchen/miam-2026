"use server";

import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { estimateNutrition } from "@/lib/nutrition";
import type { IngredientSection } from "@/lib/types";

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

export async function saveRecipe(input: SaveInput): Promise<SaveResult> {
  const account = await getAccount();
  if (!account) return { ok: false, error: "auth" };
  const title = input.title.trim().slice(0, 140);
  if (!title) return { ok: false, error: "title" };

  const admin = isAdmin(account);
  const status =
    input.intent === "draft" ? "draft" : input.intent === "mine" ? "private" : input.intent === "mod" ? "pending" : "published";
  if (status === "published" && !admin) return { ok: false, error: "forbidden" };

  const sb = await createClient();

  const ingredients: IngredientSection[] = input.ings
    .map((g) => ({
      section_fr: g.name.trim(),
      section_he: "",
      items: g.rows.filter((r) => r.text.trim()).map((r) => parseIngredient(r.text, r.note)),
    }))
    .filter((g) => g.items.length > 0);

  const steps = input.steps
    .map((g) => ({
      section_fr: g.name.trim(),
      section_he: "",
      items: g.rows
        .filter((r) => r.text.trim())
        .map((r) => ({
          title_fr: "",
          title_he: "",
          text_fr: r.text.trim(),
          text_he: "",
          image: r.photo ?? "",
          ...(r.link ? { link: r.link } : {}),
        })),
    }))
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
    ...(status === "published" ? { published_at: new Date().toISOString() } : {}),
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

  return { ok: true, id: id as string, slug, status };
}
