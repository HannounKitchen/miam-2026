import { NextResponse, type NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getAccount, isAdmin } from "@/lib/auth";
import { POLISH_SCHEMA, POLISH_SYSTEM, polishFits, polishIn, tidyOut, type PolishIn, type PolishOut } from "@/lib/aiPolish";

export const maxDuration = 120; // la traduction d'une recette complète peut prendre une minute

type Body = { title?: string; desc?: string; tip?: string; servings?: number | null; ings?: { name: string; rows: { text: string; note?: string }[] }[]; steps?: { name: string; rows: { text: string; note?: string }[] }[] };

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

  try {
    const client = new Anthropic();
    const stream = client.messages.stream({
      model: "claude-sonnet-5-5",
      max_tokens: 24000,
      system: POLISH_SYSTEM,
      thinking: { type: "adaptive" },
      output_config: { effort: "high", format: { type: "json_schema", schema: POLISH_SCHEMA as unknown as Record<string, unknown> } },
      messages: [{ role: "user", content: JSON.stringify(input) }],
    });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") return NextResponse.json({ error: "refusal" }, { status: 502 });
    if (msg.stop_reason === "max_tokens") return NextResponse.json({ error: "too-long" }, { status: 502 });
    const block = msg.content.find((c) => c.type === "text");
    const out = JSON.parse(block && block.type === "text" ? block.text : "") as PolishOut;
    if (!polishFits(out, input)) return NextResponse.json({ error: "shape" }, { status: 502 });
    return NextResponse.json(tidyOut(out), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("polish", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "api" }, { status: 502 });
  }
}
