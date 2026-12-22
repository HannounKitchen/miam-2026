import { NextResponse, type NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getAccount, isAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { recipeToInitial } from "@/lib/editorInitial";
import type { IngredientSection, StepSection } from "@/lib/types";
import { POLISH_DELTA, POLISH_SCHEMA, POLISH_SYSTEM, baseIngTexts, mergeDelta, polishFits, splitDelta, polishIn, rowKey, tidyOut, type PolishBase, type PolishIn, type PolishOut } from "@/lib/aiPolish";

export const maxDuration = 120; // la traduction d'une recette complète peut prendre une minute

type Body = { recipeId?: string; title?: string; desc?: string; tip?: string; servings?: number | null; ings?: { name: string; rows: { text: string; note?: string }[] }[]; steps?: { name: string; rows: { text: string; note?: string }[] }[] };

/** Admin seulement : à partir du contenu de l'éditeur (pas encore enregistré), propose le français corrigé, l'hébreu et la nutrition. Rien n'est enregistré ici. */
export async function POST(req: NextRequest) {
  const account = await getAccount();
  if (!isAdmin(account)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: "no-key" }, { status: 500 });

  const b = (await req.json().catch(() => ({}))) as Body;
  if (!Array.isArray(b.ings) || !Array.isArray(b.steps) || typeof b.title !== "string") return NextResponse.json({ error: "bad-body" }, { status: 400 });
  const input: PolishIn = polishIn({ title: b.title, desc: b.desc ?? "", tip: b.tip ?? "", servings: typeof b.servings === "number" ? b.servings : null, ings: b.ings, steps: b.steps });
  if (!input.title) return NextResponse.json({ error: "bad-body" }, { status: 400 });
  if (JSON.stringify(input).length > 60000) return NextResponse.json({ error: "too-long" }, { status: 413 });

  // modification d'une recette en ligne : on retrouve ce qui est déjà relu et traduit, pour ne traiter que les changements
  let base: PolishBase | null = null;
  if (typeof b.recipeId === "string" && b.recipeId) {
    const sb = await createClient();
    const { data: rec } = await sb
      .from("recipes")
      .select("id,calories,protein,title_fr,title_he,description_fr,description_he,tip_fr,tip_he,prep_time_min,cook_time_min,rest_time_min,servings,difficulty,cover_image,ingredients,steps")
      .eq("id", b.recipeId)
      .maybeSingle();
    if (rec) {
      const ini = recipeToInitial(rec as Parameters<typeof recipeToInitial>[0], []);
      const ings = (rec.ingredients ?? []) as IngredientSection[];
      const steps = (rec.steps ?? []) as StepSection[];
      base = {
        title: { fr: rec.title_fr ?? "", he: rec.title_he ?? "" },
        desc: { fr: rec.description_fr ?? "", he: rec.description_he ?? "" },
        tip: { fr: rec.tip_fr ?? "", he: rec.tip_he ?? "" },
        sections: {},
        ings: {},
        steps: {},
        ingTexts: baseIngTexts(ini.ings.flatMap((g) => g.rows.map((r) => ({ text: r.text, note: r.note ?? "" })))),
        servings: (rec.servings as number | null) ?? null,
        calories: (rec.calories as number | null) ?? null,
        protein: (rec.protein as number | null) ?? null,
      };
      ings.forEach((g, gi) => {
        if (g.section_fr && g.section_he) base!.sections[g.section_fr.trim()] = g.section_he;
        (g.items ?? []).forEach((it, ii) => {
          const row = ini.ings[gi]?.rows[ii];
          if (row) base!.ings[rowKey(row.text, row.note ?? "")] = { name_he: it.name_he ?? "", note_he: it.notes_he ?? "" };
        });
      });
      steps.forEach((g, gi) => {
        if (g.section_fr && g.section_he) base!.sections[g.section_fr.trim()] = g.section_he;
        (g.items ?? []).forEach((it, ii) => {
          const row = ini.steps[gi]?.rows[ii];
          if (!row) return;
          const withNote = !!(it.title_fr && it.text_fr);
          base!.steps[rowKey(row.text, row.note ?? "")] = withNote ? { text_he: it.title_he ?? "", note_he: it.text_he ?? "" } : { text_he: it.text_he ?? "", note_he: "" };
        });
      });
    }
  }

  const split = base ? splitDelta(input, base) : null;
  if (base && split && !split.any && !split.nutri) {
    // rien de modifié : aucun appel à l'IA
    const merged = mergeDelta(input, base, split, { title: "", desc: "", tip: "", title_he: "", desc_he: "", tip_he: "", ings: [], steps: [], calories: null, protein: null, corrections: [] });
    return NextResponse.json(merged, { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const client = new Anthropic();
    const stream = client.messages.stream({
      model: "claude-sonnet-5-5",
      max_tokens: 24000,
      system: base ? POLISH_SYSTEM + POLISH_DELTA : POLISH_SYSTEM,
      thinking: { type: "adaptive" },
      output_config: { effort: base ? "medium" : "high", format: { type: "json_schema", schema: POLISH_SCHEMA as unknown as Record<string, unknown> } },
      messages: [{ role: "user", content: base && split ? JSON.stringify({ a_traiter: split.reduced, contexte_inchange: split.ctx, nutrition: split.nutri }) : JSON.stringify(input) }],
    });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") return NextResponse.json({ error: "refusal" }, { status: 502 });
    if (msg.stop_reason === "max_tokens") return NextResponse.json({ error: "too-long" }, { status: 502 });
    const block = msg.content.find((c) => c.type === "text");
    const out = JSON.parse(block && block.type === "text" ? block.text : "") as PolishOut;
    // Le total est calculé ici à partir du détail par ingrédient (plus fiable qu'un calcul de tête de l'IA)
    const rows = (out as PolishOut & { nutri_rows?: { grams: number; kcal100: number; prot100: number }[] }).nutri_rows ?? [];
    const total = (k: "kcal100" | "prot100") => rows.reduce((t, x) => t + (Math.max(0, x.grams) * Math.max(0, x[k])) / 100, 0);
    const serv = input.servings;
    out.calories = serv && serv > 0 && rows.length ? Math.round(total("kcal100") / serv / 5) * 5 : null;
    out.protein = serv && serv > 0 && rows.length ? Math.round(total("prot100") / serv) : null;
    delete (out as { nutri_rows?: unknown }).nutri_rows;
    if (!polishFits(out, split ? split.reduced : input)) return NextResponse.json({ error: "shape" }, { status: 502 });
    return NextResponse.json(tidyOut(base && split ? mergeDelta(input, base, split, out) : out), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("polish", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "api" }, { status: 502 });
  }
}
