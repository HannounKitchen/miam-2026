/**
 * Unités et quantités des ingrédients en hébreu.
 * Les recettes stockent « 2 » + « gousses » + « d'ail » ; en hébreu on affiche « 2 שיני שום ».
 * Le singulier / pluriel dépend de la quantité (aussi après un changement du nombre de portions).
 */

type Forms = { one: string; many: string };

const UNITS: Record<string, Forms> = {
  g: { one: "גרם", many: "גרם" },
  kg: { one: "ק״ג", many: "ק״ג" },
  ml: { one: "מ״ל", many: "מ״ל" },
  cl: { one: "ס״ל", many: "ס״ל" },
  l: { one: "ליטר", many: "ליטר" },
  "c. à s.": { one: "כף", many: "כפות" },
  "c. à c.": { one: "כפית", many: "כפיות" },
  dl: { one: "דצ״ל", many: "דצ״ל" },
  brin: { one: "ענף", many: "ענפים" },
  brins: { one: "ענף", many: "ענפים" },
  tige: { one: "גבעול", many: "גבעולים" },
  tiges: { one: "גבעול", many: "גבעולים" },
  louche: { one: "מצקת", many: "מצקות" },
  louches: { one: "מצקת", many: "מצקות" },
  bol: { one: "קערה", many: "קערות" },
  bols: { one: "קערה", many: "קערות" },
  bouquet: { one: "צרור", many: "צרורות" },
  bouquets: { one: "צרור", many: "צרורות" },
  rouleau: { one: "גליל", many: "גלילים" },
  rouleaux: { one: "גליל", many: "גלילים" },
  gousse: { one: "שן", many: "שיני" },
  gousses: { one: "שן", many: "שיני" },
  "grosses gousses": { one: "שן", many: "שיני" },
  sachet: { one: "שקית", many: "שקיות" },
  sachets: { one: "שקית", many: "שקיות" },
  pincée: { one: "קורט", many: "קורטים" },
  pincées: { one: "קורט", many: "קורטים" },
  botte: { one: "צרור", many: "צרורות" },
  bottes: { one: "צרור", many: "צרורות" },
  boîte: { one: "קופסה", many: "קופסאות" },
  boîtes: { one: "קופסה", many: "קופסאות" },
  trait: { one: "שפריץ", many: "שפריצים" },
  paquet: { one: "חבילה", many: "חבילות" },
  paquets: { one: "חבילה", many: "חבילות" },
  verre: { one: "כוס", many: "כוסות" },
  verres: { one: "כוס", many: "כוסות" },
  tasse: { one: "כוס", many: "כוסות" },
  tasses: { one: "כוס", many: "כוסות" },
  "petit verre": { one: "כוסית", many: "כוסיות" },
  poignée: { one: "חופן", many: "חופנים" },
  poignées: { one: "חופן", many: "חופנים" },
  branche: { one: "ענף", many: "ענפים" },
  branches: { one: "ענף", many: "ענפים" },
  pot: { one: "צנצנת", many: "צנצנות" },
  pots: { one: "צנצנת", many: "צנצנות" },
  feuille: { one: "עלה", many: "עלים" },
  feuilles: { one: "עלה", many: "עלים" },
  cube: { one: "קובייה", many: "קוביות" },
  cubes: { one: "קובייה", many: "קוביות" },
  brique: { one: "אריזה", many: "אריזות" },
  briques: { one: "אריזה", many: "אריזות" },
  bouchon: { one: "פקק", many: "פקקים" },
  bouchons: { one: "פקק", many: "פקקים" },
  morceau: { one: "חתיכה", many: "חתיכות" },
  morceaux: { one: "חתיכה", many: "חתיכות" },
  barquette: { one: "מארז", many: "מארזים" },
  barquettes: { one: "מארז", many: "מארזים" },
  goutte: { one: "טיפה", many: "טיפות" },
  gouttes: { one: "טיפה", many: "טיפות" },
  pavé: { one: "נתח", many: "נתחים" },
  pavés: { one: "נתח", many: "נתחים" },
  tranche: { one: "פרוסה", many: "פרוסות" },
  tranches: { one: "פרוסה", many: "פרוסות" },
  tête: { one: "ראש", many: "ראשי" },
  têtes: { one: "ראש", many: "ראשי" },
};

/** Textes de quantité non numériques. */
const WORDS: [RegExp, string][] = [
  [/\bquelques\b/gi, "כמה"],
  [/\bun peu\b/gi, "קצת"],
  [/\bun ou deux\b/gi, "אחד או שניים"],
  [/\bdeux\b/gi, "שניים"],
  [/\bgouttes\b/gi, "טיפות"],
  [/\s+à\s+/g, " עד "],
];

function firstNumber(qty: string): number | null {
  const m = qty.match(/(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+))?/);
  if (!m) return null;
  if (m[2]) return Number(m[1]) / Number(m[2]);
  return Number(m[1].replace(",", "."));
}

/** Quantité affichée en hébreu (point décimal, mots traduits). */
export function heQty(qty: string): string {
  let s = qty.trim();
  if (!s) return s;
  s = s.replace(/(\d),(\d)/g, "$1.$2");
  for (const [re, he] of WORDS) s = s.replace(re, he);
  return s;
}

/** Unité en hébreu, au singulier ou au pluriel selon la quantité. */
export function heUnit(unit: string, qty: string): string {
  const u = unit.trim();
  if (!u) return "";
  const forms = UNITS[u] ?? UNITS[u.toLowerCase()];
  if (!forms) return u;
  const n = firstNumber(qty);
  const hasRange = /[-–]|\bà\b|\bעד\b/.test(qty);
  const single = n !== null && n <= 1 && !hasRange;
  return single ? forms.one : forms.many;
}

/** « qty unit » prêt à afficher selon la langue. */
export function qtyUnit(qty: string, unit: string, lang: "fr" | "he"): string {
  if (lang !== "he") return [qty, unit].filter(Boolean).join(" ").trim();
  return [heQty(qty), heUnit(unit, qty)].filter(Boolean).join(" ").trim();
}

// ---------- Singulier / pluriel des noms d'ingrédients (« 5 בצלים », « 1 בצל ») ----------
import nounPairs from "./heNouns.json";

const FORMS = new Map<string, { one: string; many: string }>();
for (const [one, many] of nounPairs as [string, string][]) {
  FORMS.set(one, { one, many });
  FORMS.set(many, { one, many });
}
const ESC = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NOUN_RE = new RegExp(
  "(^|[\\s,(])(" +
    [...FORMS.keys()].sort((a, b) => b.length - a.length).map(ESC).join("|") +
    ")(?=$|[\\s,)])",
  "g",
);

/** Met le nom hébreu au singulier ou au pluriel selon la quantité (seulement sans unité). */
export function heName(name: string, qty: string, unit: string): string {
  if (unit.trim() || !qty.trim()) return name;
  const range = /[-–]|\bà\b|\bעד\b/.test(qty);
  const n = firstNumber(qty);
  let many: boolean;
  if (/כמה|quelques/i.test(qty)) many = true;
  else if (n === null) return name;
  else many = n > 1 || range;
  return name.replace(NOUN_RE, (_m, pre: string, w: string) => {
    const f = FORMS.get(w)!;
    return pre + (many ? f.many : f.one);
  });
}
