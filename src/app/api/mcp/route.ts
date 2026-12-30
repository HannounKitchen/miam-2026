import { NextResponse, type NextRequest } from "next/server";
import { AISLE_LABEL, AISLE_ORDER, type Aisle } from "@/lib/aisles";
import { dictatedAisle } from "@/lib/dictation";
import { anon, originOf } from "@/lib/mcp";
import { findTarget, joinQty, parseManual, shopLabel, type ShopItem } from "@/lib/shoppingMerge";

// Serveur MCP minimal (« Streamable HTTP », sans session) : deux outils sur la liste de courses.
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"];

const TOOLS = [
  {
    name: "voir_liste_courses",
    title: "Voir la liste de courses",
    description: "Affiche la liste de courses Hannoun's Kitchen de la personne, rayon par rayon (cochés compris).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "ajouter_a_la_liste",
    title: "Ajouter à la liste de courses",
    description:
      "Ajoute des articles à la liste de courses. Un article par élément, avec la quantité devant s'il y en a une : « 6 œufs », « 200 g de farine », « lait ». En français ou en hébreu. Un article déjà présent voit sa quantité additionnée. Ne supprime rien.",
    inputSchema: {
      type: "object",
      properties: { articles: { type: "array", items: { type: "string", maxLength: 200 }, minItems: 1, maxItems: 100 } },
      required: ["articles"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
];

type Row = { id: string; name: string; quantity: string | null; unit: string | null; category: string | null; checked: boolean };
const toItem = (r: Row): ShopItem => ({ id: r.id, name: r.name, qty: joinQty(r.quantity ?? "", r.unit ?? ""), aisle: (r.category || "other") as Aisle, from: "", checked: r.checked });

async function load(token: string): Promise<ShopItem[] | null> {
  const r = await anon().rpc("mcp_items", { token });
  if (r.error) throw new Error(r.error.message);
  return Array.isArray(r.data) ? (r.data as Row[]).map(toItem) : null;
}

const describe = (items: ShopItem[]) =>
  AISLE_ORDER.flatMap((a) => {
    const g = items.filter((i) => i.aisle === a);
    return g.length ? [`${AISLE_LABEL[a].fr} :`, ...g.map((i) => `- ${shopLabel(i)}${i.checked ? " (coché)" : ""}`)] : [];
  }).join("\n") || "La liste est vide.";

async function add(token: string, current: ShopItem[], articles: string[]) {
  let items = [...current];
  const updates = new Map<string, string>();
  const inserts: { id: string; name: string; quantity: string; unit: string; category: Aisle }[] = [];
  for (const text of articles) {
    const p = parseManual(text);
    const qty = joinQty(p.quantity, p.unit);
    const aisle = dictatedAisle(p.name, p.unit);
    const hit = findTarget(items, p.name, { qty, from: "" });
    if (!hit) {
      const id = `new-${inserts.length}`;
      inserts.push({ id, name: p.name, quantity: p.quantity, unit: p.unit, category: aisle });
      items.push({ id, name: p.name, qty, aisle, from: "", checked: false });
      continue;
    }
    items = items.map((i) => (i.id === hit.it.id ? hit.merged : i));
    if (hit.merged.qty === hit.it.qty) continue;
    const fresh = inserts.find((x) => x.id === hit.it.id);
    if (fresh) Object.assign(fresh, { quantity: hit.merged.qty, unit: "" });
    else updates.set(hit.it.id, hit.merged.qty);
  }
  const r = await anon().rpc("mcp_add_items", { token, inserts, updates: [...updates].map(([id, quantity]) => ({ id, quantity })) });
  if (r.error) throw new Error(r.error.message);
  return r.data === true;
}

const unauthorized = (req: NextRequest) =>
  new NextResponse(null, {
    status: 401,
    headers: { "WWW-Authenticate": `Bearer resource_metadata="${originOf(req)}/.well-known/oauth-protected-resource/api/mcp"` },
  });

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) return unauthorized(req);
  const msg = (await req.json().catch(() => null)) as { id?: string | number; method?: string; params?: { protocolVersion?: string; name?: string; arguments?: { articles?: unknown } } } | null;
  if (!msg || typeof msg.method !== "string") return NextResponse.json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } }, { status: 400 });

  const ok = (result: object) => NextResponse.json({ jsonrpc: "2.0", id: msg.id, result });
  const fail = (code: number, message: string) => NextResponse.json({ jsonrpc: "2.0", id: msg.id, error: { code, message } });
  const text = (t: string, isError = false) => ok({ content: [{ type: "text", text: t }], isError });

  try {
    const items = await load(token); // vérifie le jeton à chaque demande
    if (!items) return unauthorized(req);
    if (msg.id === undefined) return new NextResponse(null, { status: 202 }); // notification

    if (msg.method === "initialize") {
      const asked = msg.params?.protocolVersion ?? "";
      return ok({ protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: "hannouns-kitchen", title: "Hannoun's Kitchen", version: "1.0.0" } });
    }
    if (msg.method === "ping") return ok({});
    if (msg.method === "tools/list") return ok({ tools: TOOLS });
    if (msg.method !== "tools/call") return fail(-32601, "Method not found");

    if (msg.params?.name === "voir_liste_courses") return text(describe(items));
    if (msg.params?.name === "ajouter_a_la_liste") {
      const raw = msg.params.arguments?.articles;
      const articles = (Array.isArray(raw) ? raw : []).filter((x): x is string => typeof x === "string").map((x) => x.trim().slice(0, 200)).filter(Boolean);
      if (!articles.length || articles.length > 100) return text("Donne entre 1 et 100 articles.", true);
      if (!(await add(token, items, articles))) return text("Ajout refusé : la liste est trop longue.", true);
      return text(`Ajouté. Liste actuelle :\n${describe((await load(token)) ?? [])}`);
    }
    return fail(-32602, "Unknown tool");
  } catch (e) {
    console.error("mcp:", e);
    return fail(-32603, "Liste de courses indisponible pour le moment.");
  }
}

// Pas de flux ouvert par le serveur
export const GET = () => new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
