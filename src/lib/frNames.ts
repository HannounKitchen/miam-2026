/**
 * Noms d'ingrédients en français : les recettes stockent le nom « tout nu » (« farine », « œuf », « ail »),
 * et le site ajoute le « de / d' » et choisit le singulier/pluriel selon la quantité affichée
 * (aussi après un changement du nombre de portions) : « 200 g de farine », « 1 œuf », « 3 œufs », « 2 gousses d'ail ».
 */
import pairs from "./frNouns.json";

const SING = new Map<string, [string, string]>();
const PLUR = new Map<string, [string, string]>();
for (const p of pairs as [string, string][]) {
  SING.set(p[0], p);
  PLUR.set(p[1], p);
}

const HAS_DE = /^(de |d['’]|du |des )/i;
const VOWEL = /^[aeiouyàâäéèêëîïôöùûüœh]/i;
const H_ASPIRE = /^(haricot|hareng|homard|houmous|hummus|harissa)/i;
const QTY_WITH_DE = /(peu|gouttes?|pincées?|poignées?|traits?)\s*$/i;

function numeric(q: string): number | null {
  const m = q.trim().match(/^(\d+)(?:[.,](\d+))?(?:\s*\/\s*(\d+))?/);
  if (!m) return null;
  if (m[3]) return Number(m[1]) / Number(m[3]);
  return Number(m[1] + (m[2] ? "." + m[2] : ""));
}

/** Singulier ou pluriel d'un nom connu, selon la quantité (aucun changement pour un nom inconnu). */
export function frInflect(name: string, qty: string, unit: string): string {
  const p = SING.get(name) ?? PLUR.get(name);
  if (!p) return name;
  if (unit.trim()) return p[1]; // « 500 g de carottes »
  const q = qty.trim();
  if (!q) return name;
  if (/quelques|à|-|–/.test(q)) return p[1];
  const v = numeric(q);
  if (v === null) return name;
  return v >= 2 ? p[1] : p[0];
}

/** Ajoute « de » / « d' » quand il y a une unité (« g », « gousses »…) ou « un peu » devant le nom. */
export function frGlue(name: string, qty: string, unit: string): string {
  const n = name.trim();
  if (!n || HAS_DE.test(n)) return n;
  if (!unit.trim() && !QTY_WITH_DE.test(qty.trim())) return n;
  return (VOWEL.test(n) && !H_ASPIRE.test(n) ? "d'" : "de ") + n;
}

/** Nom prêt à afficher : « de farine », « œufs », « d'ail »… */
export function frName(name: string, qty: string, unit: string): string {
  const bare = name.trim().replace(/^(de la |de l['’]|de |d['’]\s*|du |des )/i, "");
  return frGlue(frInflect(bare, qty, unit), qty, unit);
}
