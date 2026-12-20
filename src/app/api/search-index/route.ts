import { NextResponse } from "next/server";
import { getSearchIndex } from "@/lib/recipes";

// Index léger pour la recherche instantanée de l'entête (titres FR/HE).
export async function GET() {
  const { items } = await getSearchIndex();
  const slim = items.map((it) => ({
    slug: it.slug,
    fr: it.title_fr,
    he: it.title_he,
    al: it.aliases ?? [],
  }));
  return NextResponse.json(slim, {
    headers: { "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=120" },
  });
}
