import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { SITE } from "@/lib/site";
import { langPath } from "@/lib/langPath";
import { CANONICAL_HOLIDAYS } from "@/lib/holidays";

export const dynamic = "force-dynamic";

/** Plan du site pour Google : accueil, pages, catégories/fêtes et toutes les recettes publiées. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE}/recherche`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE}/categories`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/a-propos`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    const sb = await createClient();
    const [recipes, cats] = await Promise.all([
      sb.from("recipes").select("slug,updated_at,published_at").eq("status", "published").limit(5000),
      sb.from("categories").select("slug"),
    ]);
    const catSlugs = new Set<string>([
      "quotidien",
      ...CANONICAL_HOLIDAYS.map((h) => h.slug),
      ...(cats.data ?? []).map((c) => c.slug as string),
    ]);
    catSlugs.forEach((slug) =>
      entries.push({ url: `${SITE}/categories/${slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 }),
    );
    (recipes.data ?? []).forEach((r) =>
      entries.push({
        url: `${SITE}/recettes/${encodeURI(r.slug as string)}`,
        lastModified: new Date((r.updated_at as string) || (r.published_at as string) || now),
        changeFrequency: "monthly",
        priority: 0.9,
      }),
    );
  } catch {
    // base indisponible : on garde au moins les pages fixes
  }
  // chaque page existe en français et en hébreu (/he/…) : les deux sont déclarées à Google
  return entries.flatMap((e) => {
    const path = e.url.slice(SITE.length);
    const fr = e.url;
    const he = SITE + langPath(path, "he");
    const alternates = { languages: { fr, he } };
    return [{ ...e, alternates }, { ...e, url: he, alternates }];
  });
}
