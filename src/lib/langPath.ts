/** Adresses hébraïques : les pages publiques existent aussi sous /he/… (même page, affichée en hébreu). */
import type { Lang } from "@/lib/types";

const PUBLIC = /^\/($|[?#])|^\/(recettes|categories)(\/|$|[?#])|^\/(a-propos|recherche|confidentialite)\/?($|[?#])/;

/** « /he/recettes/x » → « /recettes/x » ; les autres adresses ne changent pas. */
export const stripHe = (path: string) => path.replace(/^\/he(?=\/|$|[?#])/, "").replace(/^(?=$|[?#])/, "/");

export const isPublicPath = (path: string) => PUBLIC.test(path);

/** Adresse d'une page publique dans la langue voulue. */
export function langPath(path: string, lang: Lang): string {
  const bare = stripHe(path);
  if (lang !== "he" || !isPublicPath(bare)) return bare;
  return "/he" + bare.replace(/^\/(?=$|[?#])/, "");
}

/** Balises canonical + hreflang d'une page publique. */
export const langAlternates = (path: string, lang: Lang) => ({
  canonical: langPath(path, lang),
  languages: { fr: path, he: langPath(path, "he"), "x-default": path },
});
