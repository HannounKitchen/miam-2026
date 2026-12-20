// Recherche tolérante, FR + HE : accents, pluriels (citron / citrons), petits mots (au / aux / de…),
// fautes de frappe légères, niqqud et lettres finales hébraïques, préfixes hébreux (ה, ו, ב, ל…).

const STOP = new Set([
  "a", "au", "aux", "de", "du", "des", "d", "la", "le", "les", "l", "un", "une", "et", "en", "sur", "sans", "avec", "pour", "a", "à",
]);
const FINALS: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };

/** Minuscules, sans accents, sans niqqud, lettres finales normalisées, ponctuation → espaces. */
export function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u0591-\u05c7]/g, "")
    .replace(/[ךםןףץ]/g, (c) => FINALS[c])
    .replace(/[œ]/g, "oe")
    .replace(/[’'`"״׳.,;:!?()«»\-–—/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const isHe = (w: string) => /[\u05d0-\u05ea]/.test(w);

/** Racine approximative : retire pluriels français (s, x) et hébreux (ים, ות). */
function stem(w: string): string {
  if (isHe(w)) return w.length > 4 && /(ימ|ות)$/.test(w) ? w.slice(0, -2) : w;
  return w.length > 3 && /[sx]$/.test(w) ? w.slice(0, -1) : w;
}

export function tokens(s: string, dropStop: boolean): string[] {
  const all = fold(s).split(" ").filter(Boolean);
  const kept = dropStop ? all.filter((w) => !STOP.has(w)) : all;
  return (kept.length ? kept : all).map(stem);
}

function near(a: string, b: string): boolean {
  // distance d'édition ≤ 1 (substitution, ajout, retrait)
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

const HE_PREFIX = /^[הובלמשכ]/;

/** Un mot de la recherche correspond-il à un mot du titre ? 2 = exact, 1 = début de mot / faute légère, 0 = non. */
function tokenScore(q: string, t: string): number {
  if (q === t) return 2;
  if (t.startsWith(q)) return 1;
  if (isHe(t) && t.length > 2 && HE_PREFIX.test(t)) {
    const u = t.slice(1);
    if (u === q) return 2;
    if (u.startsWith(q)) return 1;
  }
  if (q.length >= 5 && t.length >= 4 && near(q, t.slice(0, q.length)) ) return 1;
  if (q.length >= 5 && near(q, t)) return 1;
  return 0;
}

/** Score d'un texte pour une recherche : 0 = ne correspond pas ; plus c'est haut, mieux c'est. */
export function matchScore(query: string, ...texts: (string | null | undefined)[]): number {
  const qt = tokens(query, true);
  if (!qt.length) return 0;
  let best = 0;
  for (const text of texts) {
    if (!text) continue;
    const tt = tokens(text, false);
    let total = 0;
    let ok = true;
    for (const q of qt) {
      let m = 0;
      for (const t of tt) m = Math.max(m, tokenScore(q, t));
      if (!m) {
        ok = false;
        break;
      }
      total += m;
    }
    if (!ok) continue;
    const bonus = fold(text).startsWith(fold(query)) ? 3 : tt[0] === qt[0] ? 1 : 0;
    best = Math.max(best, total + bonus);
  }
  return best;
}
