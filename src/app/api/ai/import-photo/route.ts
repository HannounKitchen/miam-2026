import { NextResponse, type NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getAccount, isAdmin } from "@/lib/auth";

export const maxDuration = 120;

type Body = { image?: string; text?: string; answers?: { q: string; a: string }[]; notes?: string; categories?: { value: string; label: string }[] };

const str = { type: "string" } as const;
const intOrNull = { anyOf: [{ type: "integer" }, { type: "null" }] } as const;
const rows = { type: "array", items: { type: "object", additionalProperties: false, required: ["text", "note"], properties: { text: str, note: str } } } as const;
const groups = { type: "array", items: { type: "object", additionalProperties: false, required: ["name", "rows"], properties: { name: str, rows } } } as const;

const SYSTEM = `Tu es l'assistant de rédaction du site de recettes « Hannoun's Kitchen » (cuisine familiale française, séfarade, ashkénaze et du Moyen-Orient ; recettes casher).
On te donne la PHOTO d'une recette (page de livre, carnet manuscrit, capture d'écran, étiquette…) ou d'un plat, et parfois des directives de l'administrateur. Tu rédiges la recette en français, prête à être relue.

- Si la photo contient une recette écrite : transcris-la fidèlement (quantités, températures, durées), corrige les fautes, mets-la dans le style du site. Si le texte est en hébreu ou en anglais, traduis-le en français. N'invente aucun ingrédient ni étape absents de la photo.
- Si la photo montre seulement un plat : propose une recette plausible, en suivant les directives.
- Les directives de l'administrateur priment (ex. « version sans lactose », « pour 6 personnes », « ignore la deuxième recette »).
- Ingrédients : une ligne par ingrédient, au format « 200 g de farine », « 3 œufs », « 1 pincée de sel » (quantité, unité, nom) ; la note (facultative) sert aux précisions (« fondu », « à température ambiante »). Regroupe en sections (« Pour la pâte », « Pour la crème ») seulement si la recette en a ; sinon une seule section au nom vide.
- Étapes : phrases claires à l'infinitif ou à l'impératif (une forme unique), une action principale par étape, majuscule et point final. Jamais de gras, de markdown ni de puces. La note (facultative) sert à une astuce courte liée à l'étape.
- desc : une ou deux phrases qui donnent envie (sans inventer de souvenir personnel). tip : conseil du chef s'il y en a un dans la source, sinon chaîne vide.
- servings : seulement si indiqué sur la photo ou dans les directives, sinon null. Temps en minutes (prep_min, cook_min, rest_min) : ceux de la photo, sinon une estimation raisonnable, null si non pertinent. difficulty : easy, medium ou hard.
- categories : 1 à 3 valeurs, choisies UNIQUEMENT dans la liste fournie, les plus pertinentes pour ce plat.
- MODE DICTÉE : si la source est un texte dicté (sans photo), c'est la recette racontée à voix haute par l'administrateur (ingrédients, gestes, temps) : rédige-la proprement en suivant exactement ce qui est dit, sans rien inventer. S'il manque une information essentielle que seul lui connaît (quantité d'un ingrédient, temps ou température de cuisson, étape évidente non racontée), n'invente pas : pose jusqu'à 4 questions courtes et précises dans « questions » ; laisse les champs concernés le plus fidèle possible au texte. S'il y a déjà des réponses à tes questions (« reponses »), utilise-les et laisse « questions » vide. Avec une photo, « questions » reste toujours vide.
- title : le titre de la recette. remarks : une phrase courte pour signaler un point douteux ou illisible (sinon chaîne vide).`;

/** Admin : à partir d'une photo (et de directives), rédige la recette en français pour l'éditeur. Rien n'est enregistré ici. */
export async function POST(req: NextRequest) {
  const account = await getAccount();
  if (!isAdmin(account)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: "no-key" }, { status: 500 });

  const b = (await req.json().catch(() => ({}))) as Body;
  const m = b.image ? /^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/.exec(b.image) : null;
  const dictation = typeof b.text === "string" ? b.text.trim().slice(0, 6000) : "";
  if (!m && !dictation) return NextResponse.json({ error: "bad-image" }, { status: 400 });
  if (m && m[2].length > 4_000_000) return NextResponse.json({ error: "too-big" }, { status: 413 });
  const answers = (Array.isArray(b.answers) ? b.answers : []).filter((x) => x && typeof x.q === "string" && typeof x.a === "string").slice(0, 6);
  const cats = (Array.isArray(b.categories) ? b.categories : []).filter((c) => c && typeof c.value === "string").slice(0, 60);
  const notes = typeof b.notes === "string" ? b.notes.trim().slice(0, 600) : "";

  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["title", "desc", "tip", "servings", "prep_min", "cook_min", "rest_min", "difficulty", "categories", "ings", "steps", "remarks", "questions"],
    properties: {
      title: str,
      desc: str,
      tip: str,
      servings: intOrNull,
      prep_min: intOrNull,
      cook_min: intOrNull,
      rest_min: intOrNull,
      difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
      categories: { type: "array", items: cats.length ? { type: "string", enum: cats.map((c) => c.value) } : str },
      ings: groups,
      steps: groups,
      remarks: str,
      questions: { type: "array", items: str },
    },
  };

  try {
    const client = new Anthropic();
    const stream = client.messages.stream({
      model: "claude-sonnet-5-5",
      max_tokens: 16000,
      system: SYSTEM,
      thinking: { type: "adaptive" },
      output_config: { effort: "medium", format: { type: "json_schema", schema: schema as unknown as Record<string, unknown> } },
      messages: [
        {
          role: "user",
          content: [
            ...(m ? [{ type: "image" as const, source: { type: "base64" as const, media_type: m[1] as "image/jpeg", data: m[2] } }] : []),
            {
              type: "text" as const,
              text:
                `Catégories autorisées (valeur : libellé) :\n${cats.map((c) => `${c.value} : ${c.label}`).join("\n")}\n\n` +
                (dictation ? `Recette dictée par l'administrateur :\n${dictation}\n\n` : "") +
                (answers.length ? `Réponses aux questions :\n${answers.map((x) => `- ${x.q} → ${x.a}`).join("\n")}\n\n` : "") +
                `Directives de l'administrateur : ${notes || "(aucune)"}`,
            },
          ],
        },
      ],
    });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") return NextResponse.json({ error: "refusal" }, { status: 502 });
    if (msg.stop_reason === "max_tokens") return NextResponse.json({ error: "too-long" }, { status: 502 });
    const block = msg.content.find((c) => c.type === "text");
    const out = JSON.parse(block && block.type === "text" ? block.text : "");
    if (m || answers.length) out.questions = [];
    return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("import-photo", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "api" }, { status: 502 });
  }
}
