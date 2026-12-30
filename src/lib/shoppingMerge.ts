// Règles de la liste de courses sans navigateur ni base : utilisées par le site ET par le connecteur Claude (/api/mcp).
import type { Aisle } from "@/lib/aisles";
import { frName } from "@/lib/frNames";
import { correctName } from "@/lib/aisleWords";
import { heNameKey, heUnitKey, isHe, parseManualHe } from "@/lib/shoppingHe";

export type ShopItem = {
  id: string;
  name: string;
  qty: string; // « 200 g », « 4 »…
  aisle: Aisle;
  from: string; // titre de la recette d'origine (vide si ajout manuel)
  checked: boolean;
};
export const joinQty = (q: string, u: string) => [q, u].filter(Boolean).join(" ").trim();

// ---------- fusion des articles identiques ----------
const strip = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Clé d'un nom : sans accents, sans « de / d' / du / des », au singulier. */
const nameKey = (n: string) =>
  isHe(n) ? heNameKey(n) : strip(n)
    .trim()
    .replace(/^(de la |de l['’]|de |d['’]\s*|du |des )/, "")
    .split(/\s+/)
    .map((w) => w.replace(/[sx]$/, ""))
    .join(" ");
const unitKey = (u: string) => isHe(u) ? heUnitKey(u) : strip(u).replace(/[.\s]/g, "").replace(/s$/, "");
/** « 1 gousse » → { num: 1, unit: "gousse" } ; null si ce n'est pas un nombre simple (« quelques », « 2-3 »…). */
function parseQty(q: string): { num: number; unit: string } | null {
  const m = q.trim().match(/^(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+))?\s*(.*)$/);
  if (!m) return null;
  if (/^(-|–|à)/.test(m[3])) return null;
  const num = m[2] ? Number(m[1]) / Number(m[2]) : Number(m[1].replace(",", "."));
  return Number.isFinite(num) ? { num, unit: m[3].trim() } : null;
}
const fmtNum = (v: number) => String(Math.round(v * 100) / 100).replace(".", ",");
const pluralUnit = (u: string, v: number) => (v >= 2 && /^[a-zéèêîôûàç]{4,}$/i.test(u) && !/[sx]$/i.test(u) ? u + "s" : u);

/** Ajoute `inc` à l'article `t` s'ils sont fusionnables : renvoie l'article mis à jour, ou null. */
export function absorb(t: ShopItem, inc: { qty: string; from: string }): ShopItem | null {
  const from = !inc.from || t.from === inc.from || t.from.includes(inc.from) ? t.from : t.from ? `${t.from}, ${inc.from}` : inc.from;
  if (!inc.qty.trim()) return { ...t, from }; // déjà sur la liste
  if (!t.qty.trim()) return { ...t, qty: inc.qty, from };
  const a = parseQty(t.qty);
  const b = parseQty(inc.qty);
  if (!a || !b || unitKey(a.unit) !== unitKey(b.unit)) return null;
  const sum = a.num + b.num;
  const unit = pluralUnit(a.unit.length >= b.unit.length ? a.unit : b.unit, sum);
  return { ...t, qty: `${fmtNum(sum)}${unit ? " " + unit : ""}`, from };
}
export const findTarget = (items: ShopItem[], name: string, inc: { qty: string; from: string }) => {
  const k = nameKey(name);
  for (const it of items) {
    if (it.checked || nameKey(it.name) !== k) continue;
    const merged = absorb(it, inc);
    if (merged) return { it, merged };
  }
  return null;
};

const UNITS =
  /^(g|kg|mg|ml|cl|dl|l|c\.? ?à ?[sc]\.?|cuill?[eè]res? à (?:soupe|caf[ée])|gousses?|bo[iî]tes?|bottes?|tranches?|pinc[ée]es?|feuilles?|branches?|sachets?|pots?|paquets?|verres?|bouteilles?|briques?|kilos?|grammes?|litres?|rouleaux?|packs?)$/i;
/** « sucre, poireau, 1,5 l de lait » → trois articles. Les virgules des nombres et des parenthèses ne coupent pas. */
export const splitList = (text: string): string[] =>
  text
    .split(/(?:[;\n]|,(?!\d)|(?<!\d),)(?![^()]*\))/)
    .map((x) => x.trim())
    .filter(Boolean);

/** Saisie rapide : « 3 carottes », « 200 g de farine » → quantité, unité, nom. */
export function parseManual(text: string): { name: string; quantity: string; unit: string } {
  const t = text.trim();
  if (isHe(t)) return parseManualHe(t);
  const m = t.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)\s*(.*)$/);
  const cap = (x: string) => {
    const c = correctName(x);
    return c.charAt(0).toUpperCase() + c.slice(1);
  };
  if (!m || !m[2]) return { name: cap(t), quantity: "", unit: "" };
  let rest = m[2].trim();
  let unit = "";
  const w = rest.match(/^(c\.? ?à ?[sc]\.?|cuill?[eè]res? à (?:soupe|caf[ée])|\S+)\s*(.*)$/i);
  if (w && UNITS.test(w[1]) && w[2]) {
    unit = w[1];
    rest = w[2];
  }
  rest = rest.replace(/^(de la |de l['’]|de |d['’]\s*|du |des )/i, "").trim();
  return { name: cap(rest), quantity: m[1], unit };
}

/** Ligne d'un article, comme sur une liste papier : « 2 carottes », « 1 gousse d'ail », « 1 boîte de thon ». */
export function shopLabel(it: { name: string; qty: string }, lang: "fr" | "he" = "fr"): string {
  const q = it.qty.trim();
  if (!q) return it.name;
  if (lang === "he") return `${q} ${it.name}`;
  const m = q.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?(?:\s*(?:-|–|à)\s*\d+(?:[.,]\d+)?)?|quelques|un peu)\s*(.*)$/i);
  const num = m ? m[1] : q;
  const unit = m ? m[2] : "";
  const lower = it.name.charAt(0).toLowerCase() + it.name.slice(1);
  return `${q} ${frName(lower, num, unit)}`;
}
