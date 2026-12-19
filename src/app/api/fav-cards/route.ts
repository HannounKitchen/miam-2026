import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { difficultyLabel, formatTime } from "@/lib/i18n";

/** Données minimales des cartes pour une liste d'identifiants (page « Mes favoris »).
 *  La base ne renvoie que ce que l'utilisateur a le droit de voir (publiées + les siennes). */
export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .filter((x) => /^[0-9a-f-]{36}$/i.test(x))
    .slice(0, 300);
  const lang = req.nextUrl.searchParams.get("lang") === "he" ? "he" : "fr";
  if (ids.length === 0) return NextResponse.json([]);
  const sb = await createClient();
  const { data } = await sb
    .from("recipes")
    .select("id,slug,title_fr,title_he,cover_image,prep_time_min,cook_time_min,rest_time_min,difficulty,is_featured")
    .in("id", ids);
  const out = (data ?? []).map((r) => {
    const total = (r.prep_time_min ?? 0) + (r.cook_time_min ?? 0) + (r.rest_time_min ?? 0);
    const meta = [formatTime(total || null, lang), difficultyLabel(r.difficulty, lang)].filter(Boolean) as string[];
    return {
      id: r.id as string,
      slug: r.slug as string,
      title: lang === "he" && r.title_he ? (r.title_he as string) : (r.title_fr as string),
      cover: (r.cover_image as string | null) ?? null,
      featured: !!r.is_featured,
      meta,
    };
  });
  return NextResponse.json(out, { headers: { "Cache-Control": "private, no-store" } });
}
