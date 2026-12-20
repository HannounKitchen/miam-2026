// Lecture d'une ligne d'ingrédient saisie dans l'éditeur : « deux œufs », « une demi tasse de sucre », « 200 g de farine »
// → { quantity, unit, name_fr, … }. Les nombres écrits en lettres sont convertis en chiffres.

const NUM: Record<string, number> = {
  un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10,
  onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20,
};
const FRAC: Record<string, string> = { demi: "1/2", demie: "1/2", quart: "1/4", tiers: "1/3" };

const fmt = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");
const strip = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Remplace un nombre écrit en lettres, au début de la ligne, par des chiffres. Sinon renvoie le texte tel quel. */
export function wordsToDigits(text: string): string {
  const t = text.trim();
  const low = strip(t);

  // « demi tasse », « demie », « demi-litre », « une demi tasse »
  let m = low.match(/^(?:une?\s+)?(demie?)(?:-|\s+)(?=\S)/);
  if (m) return `1/2 ${t.slice(m[0].length)}`;

  // « un quart de litre », « trois quarts de … », « deux tiers de … »
  m = low.match(/^(un|une|deux|trois)\s+(quarts?|tiers)\b(?:\s+(?:de|du|des|d['’]))?\s*/);
  if (m) {
    const n = NUM[m[1]];
    const d = m[2].startsWith("quart") ? 4 : 3;
    return `${n}/${d} ${t.slice(m[0].length)}`.trim();
  }

  // « une douzaine d'œufs », « une dizaine de … »
  m = low.match(/^(une|deux)\s+(douzaines?|dizaines?)\b(?:\s+(?:de|du|des|d['’]))?\s*/);
  if (m) {
    const n = NUM[m[1]] * (m[2].startsWith("douz") ? 12 : 10);
    return `${n} ${t.slice(m[0].length)}`.trim();
  }

  // « deux œufs », « deux et demi … », « un et demi litre »
  m = low.match(/^(une?|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt)\b(?:\s+et\s+(demie?|quart))?(?=\s|$)/);
  if (m) {
    const rest = low.slice(m[0].length).trim();
    // « un peu de sel », « un ou deux » : pas une quantité
    if (/^(peu|ou)\b/.test(rest) || !rest) return t;
    let n = NUM[m[1]];
    if (m[2]) n += m[2].startsWith("demi") ? 0.5 : 0.25;
    return `${fmt(n)} ${t.slice(m[0].length).trim()}`;
  }
  return t;
}

const UNITS =
  "kg|g|mg|l|dl|cl|ml|kilos?|kilogrammes?|grammes?|gr|litres?|millilitres?|centilitres?|décilitres?|cuill[eè]res?\\s+à\\s+soupe|cuill[eè]res?\\s+à\\s+caf[eé]|c\\.?\\s*à\\s*soupe|c\\.?\\s*à\\s*caf[eé]|c\\.?\\s*à\\s*s\\.?|c\\.?\\s*à\\s*c\\.?|cs|cc|càs|càc|pinc[ée]es?|sachets?|bo[iî]tes?|tranches?|gousses?|brins?|tiges?|louches?|bols?|bouquets?|rouleaux?|rouleau|bottes?|verres?|tasses?|pots?|feuilles?|morceaux?|poign[ée]es?|paquets?|cubes?|branches?";
const RE_ING = new RegExp(
  `^\\s*(\\d+(?:[.,]\\d+)?\\s*(?:à|-|–)\\s*\\d+(?:[.,]\\d+)?|\\d+(?:[.,]\\d+)?(?:\\s*/\\s*\\d+)?)\\s*(${UNITS})?(?!\\p{L})\\.?\\s*(?:de\\s+|d['’]\\s*|du\\s+|des\\s+)?(.*)$`,
  "iu",
);

/** Unité écrite de plusieurs façons → forme standard du site (celle que la version hébreu sait traduire). */
export function normalizeUnit(u: string): string {
  const k = strip(u).replace(/\s+/g, " ").replace(/\./g, "").trim();
  if (/^(l|litres?)$/.test(k)) return "l";
  if (/^(ml|millilitres?)$/.test(k)) return "ml";
  if (/^(cl|centilitres?)$/.test(k)) return "cl";
  if (/^(dl|decilitres?)$/.test(k)) return "dl";
  if (/^(g|gr|grammes?)$/.test(k)) return "g";
  if (/^(kg|kilos?|kilogrammes?)$/.test(k)) return "kg";
  if (/^(cuilleres? a soupe|c a soupe|c a s|cs|cas)$/.test(k)) return "c. à s.";
  if (/^(cuilleres? a cafe|c a cafe|c a c|cc|cac)$/.test(k)) return "c. à c.";
  return u.trim();
}

/** « 200 g de farine » → { quantity: "200", unit: "g", name: "farine" } ; sans nombre → tout dans le nom. */
export function parseIngredient(text: string, note: string) {
  const t = wordsToDigits(text.trim());
  const m = t.match(RE_ING);
  const base =
    m && m[3].trim()
      ? { quantity: m[1].replace(/\s*(?:à|-|–)\s*/, " à ").replace(/\s*\/\s*/g, "/"), unit: normalizeUnit(m[2] ?? ""), name: m[3].trim() }
      : { quantity: "", unit: "", name: text.trim() };
  return {
    quantity: base.quantity,
    unit: base.unit,
    name_fr: base.name,
    name_he: "",
    notes_fr: note.trim(),
    notes_he: "",
  };
}
