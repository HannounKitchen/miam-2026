/** Dernières recettes vues, gardées sur l'appareil du visiteur (aucun compte, rien envoyé au serveur). */
export type Recent = { slug: string; fr: string; he: string; cover: string | null };
export const RECENT_KEY = "hk_recent";
export const RECENT_MAX = 6;

export function readRecent(): Recent[] {
  try {
    const l = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(l) ? l.filter((r) => r && typeof r.slug === "string").slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

export function addRecent(r: Recent) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([r, ...readRecent().filter((x) => x.slug !== r.slug)].slice(0, RECENT_MAX)));
  } catch {}
}
