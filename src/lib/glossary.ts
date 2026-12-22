import { createClient } from "@/lib/supabase/server";

export type GlossEntry = {
  id: string;
  term_fr: string;
  variants_fr: string;
  def_fr: string;
  term_he: string;
  variants_he: string;
  def_he: string;
};

/** Dictionnaire de cuisine. Vide si la table n'existe pas encore (migration 0020 non lancée). */
export async function loadGlossary(): Promise<GlossEntry[]> {
  try {
    const sb = await createClient();
    const r = await sb.from("glossary").select("id,term_fr,variants_fr,def_fr,term_he,variants_he,def_he").order("term_fr");
    if (r.error) return [];
    return (r.data ?? []) as GlossEntry[];
  } catch {
    return [];
  }
}

/** Minuscules sans accents, caractère par caractère (la longueur du texte est conservée). */
export function fold(s: string): string {
  let o = "";
  for (const ch of s) {
    const f = ch.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    o += f.length === ch.length ? f : ch.toLowerCase().length === ch.length ? ch.toLowerCase() : ch;
  }
  return o;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Mots courants qui se confondent avec une forme d'un verbe du dictionnaire (ingrédient, ustensile) :
 *  comparés AVEC les accents (« beurre » = ingrédient, « beurré » = geste). */
const AMBIGUOUS = new Set(["beurre", "glace", "sable", "poche", "lie", "fraise", "fraises"]);

export type GlossHit = { start: number; end: number; entry: GlossEntry };

/** Repère les mots du dictionnaire dans un texte (sans tenir compte des accents ni des majuscules). */
export function findTerms(text: string, entries: GlossEntry[], lang: "fr" | "he"): GlossHit[] {
  if (!text || !entries.length) return [];
  const map = new Map<string, GlossEntry>();
  for (const e of entries) {
    const list = (lang === "he" ? e.variants_he : e.variants_fr).split(/[,،;\n]+/);
    if (lang === "fr") list.push(e.term_fr);
    for (const v of list) {
      const k = fold(v.trim().replace(/\s+/g, " "));
      if (k && !map.has(k)) map.set(k, e);
    }
  }
  if (!map.size) return [];
  const keys = [...map.keys()].sort((a, b) => b.length - a.length).map(esc);
  const pre = lang === "he" ? "[והבלמכש]{0,2}" : "";
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${pre}(${keys.join("|")})(?![\\p{L}\\p{N}])`, "giu");
  const folded = fold(text);
  const hits: GlossHit[] = [];
  for (const m of folded.matchAll(re)) {
    const word = m[1];
    const start = (m.index ?? 0) + (m[0].length - word.length);
    const e = map.get(word);
    if (e && !(lang === "fr" && AMBIGUOUS.has(text.slice(start, start + word.length).toLowerCase()))) hits.push({ start, end: start + word.length, entry: e });
  }
  return hits;
}
