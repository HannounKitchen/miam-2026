import { NextResponse, type NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { POLISH_SCHEMA, POLISH_SYSTEM, polishFits, polishInput, type PolishResult } from "@/lib/aiPolish";

export const maxDuration = 120; // la traduction d'une recette complète peut prendre une minute

/** Admin seulement : propose (sans rien enregistrer) le français corrigé, l'hébreu et la nutrition d'une recette déjà enregistrée. */
export async function POST(req: NextRequest) {
  const account = await getAccount();
  if (!isAdmin(account)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: "no-key" }, { status: 500 });

  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "bad-id" }, { status: 400 });

  const sb = await createClient();
  const { data: r } = await sb
    .from("recipes")
    .select("title_fr,description_fr,tip_fr,servings,ingredients,steps")
    .eq("id", id)
    .maybeSingle();
  if (!r) return NextResponse.json({ error: "not-found" }, { status: 404 });

  try {
    const client = new Anthropic();
    const stream = client.messages.stream({
      model: "claude-sonnet-5-5",
      max_tokens: 24000,
      system: POLISH_SYSTEM,
      thinking: { type: "adaptive" },
      output_config: { effort: "medium", format: { type: "json_schema", schema: POLISH_SCHEMA as unknown as Record<string, unknown> } },
      messages: [{ role: "user", content: JSON.stringify(polishInput(r as never)) }],
    });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") return NextResponse.json({ error: "refusal" }, { status: 502 });
    if (msg.stop_reason === "max_tokens") return NextResponse.json({ error: "too-long" }, { status: 502 });
    const block = msg.content.find((b) => b.type === "text");
    const res = JSON.parse(block && block.type === "text" ? block.text : "") as PolishResult;
    if (!polishFits(res, r as never)) return NextResponse.json({ error: "shape" }, { status: 502 });
    return NextResponse.json(res, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("polish", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "api" }, { status: 502 });
  }
}
