import { createClient } from "@/lib/supabase/server";

/** Autres orthographes (recherche) d'une recette. Vide si la colonne n'existe pas encore (migration 0019 non lancée). */
export async function loadAliases(id: string): Promise<string> {
  try {
    const sb = await createClient();
    const r = await sb.from("recipes").select("search_aliases").eq("id", id).maybeSingle();
    return ((r.data as { search_aliases?: string | null } | null)?.search_aliases ?? "").trim();
  } catch {
    return "";
  }
}

/** « tfina,  Tfinah , tefina » → « tfina, Tfinah, tefina » (virgules, espaces facultatifs, doublons retirés). */
export function normalizeAliases(raw: string): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const w of raw.split(/[,،;\n]+/)) {
    const t = w.trim().replace(/\s+/g, " ");
    const k = t.toLowerCase();
    if (t && !seen.has(k)) {
      seen.add(k);
      out.push(t);
    }
  }
  return out.join(", ").slice(0, 600);
}
