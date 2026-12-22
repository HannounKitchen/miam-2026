import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** « Recette aléatoire » : renvoie vers une recette publiée tirée au sort. */
export async function GET(request: Request) {
  const sb = await createClient();
  const { data } = await sb.from("recipes").select("slug").eq("status", "published");
  const slugs = (data ?? []) as { slug: string }[];
  const pick = slugs[Math.floor(Math.random() * slugs.length)];
  const res = NextResponse.redirect(new URL(pick ? `/recettes/${pick.slug}` : "/", request.url), 307);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
