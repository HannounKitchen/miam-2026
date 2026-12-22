import { fuzzyAisle, phraseAisle, wordAisle } from "@/lib/aisleWords";
import { heAisle, isHe } from "@/lib/shoppingHe";

export type Aisle = "produce" | "fresh" | "meat" | "grocery" | "home" | "bakery" | "other";

export const AISLE_ORDER: Aisle[] = ["produce", "grocery", "home", "bakery", "other", "meat", "fresh"];

export const AISLE_LABEL: Record<Aisle, { fr: string; he: string }> = {
  produce: { fr: "Fruits & légumes", he: "פירות וירקות" },
  meat: { fr: "Viandes & poissons", he: "בשר ודגים" },
  fresh: { fr: "Frais", he: "מוצרים טריים" },
  grocery: { fr: "Épicerie", he: "מכולת" },
  home: { fr: "Maison", he: "מוצרי בית" },
  bakery: { fr: "Boulangerie", he: "מאפייה" },
  other: { fr: "Autres", he: "אחר" },
};

const RULES: [Aisle, RegExp][] = [
  ["home", /(?<!\p{L})(papier (toilette|wc|alu|aluminium|cuisson|sulfuris[ée]|absorbant|essuie)|essuie[- ]tout|sopalin|[ée]ponge|liquide vaisselle|vaisselle|lessive|d[ée]tergent|adoucissant|javel|nettoyant|d[ée]sinfectant|savon|shampoo?ing|dentifrice|mouchoirs?|serviettes?|sacs? (poubelle|cong[ée]lation)|poubelle|film (alimentaire|plastique)|aluminium|barquettes?|gobelets?|assiettes? (jetables?|carton)|bougies?|piles?|ampoules?|brosse|gants?|lingettes?)(?!\p{L})/iu],
  ["grocery", /(?<!\p{L})(concentr[ée]|boite de|bo[iî]te de|conserve)(?!\p{L})/iu],
  ["meat", /(?<!\p{L})(poulet|boeuf|bœuf|veau|agneau|dinde|canard|steak|viande|saucisse|merguez|entrec[oô]te|roti|rôti|escalope|c[oô]telette|hach[ée]|saumon|thon|poisson|cabillaud|dorade|colin|crevette|sardine|anchois|merlan|filet)(?!\p{L})/iu],
  ["bakery", /(?<!\p{L})(pain|baguette|brioche|pita|pâte feuilletée|pate feuilletee|pâte brisée|pate brisee|feuilles de brick|filo|wraps?|tortilla)(?!\p{L})/iu],
  ["fresh", /(?<!\p{L})(lait|cr[èe]me|beurre|fromage|yaourt|yogourt|oeufs?|œufs?|mascarpone|ricotta|mozzarella|parmesan|gruy[èe]re|feta|chantilly|margarine|levure fra[iî]che)(?!\p{L})/iu],
  ["produce", /(?<!\p{L})(citron|orange|pomme|poire|banane|fraise|framboise|cerise|abricot|p[êe]che|raisin|ananas|mangue|avocat|tomate|oignon|ail|échalote|echalote|carotte|courgette|aubergine|poivron|concombre|salade|laitue|[ée]pinard|chou|poireau|c[ée]leri|pomme de terre|patate|champignon|persil|coriandre|menthe|basilic|ciboulette|aneth|thym|romarin|gingembre|haricot vert|potiron|courge|betterave|radis|fenouil|herbes?|citrouille|navet)(?!\p{L})/iu],
  ["grocery", /(?<!\p{L})(farine|sucre|sel|poivre|huile|vinaigre|riz|p[âa]tes|semoule|couscous|lentilles?|pois chiches?|amandes?|noix|noisettes?|pistaches?|cacahu[eè]tes?|chocolat|cacao|vanille|cannelle|paprika|cumin|curcuma|[ée]pices?|miel|confiture|conserve|concentr[ée]|bouillon|sauce|moutarde|ketchup|mayonnaise|th[ée]|caf[ée]|maïzena|maizena|levure|bicarbonate|g[ée]latine|raisins secs|dattes?|tahini|t[ée]hina|sirop|sésame|sesame|chapelure|biscuits?|boudoirs?)(?!\p{L})/iu],
];

/** Rayon probable d'un ingrédient, d'après son nom : expressions connues, mots du dictionnaire, mots-clés, puis fautes de frappe. */
export function aisleOf(name: string): Aisle {
  if (isHe(name)) return heAisle(name);
  const fromPhrase = phraseAisle(name);
  if (fromPhrase) return fromPhrase;
  const fromWord = wordAisle(name);
  if (fromWord) return fromWord;
  const n = name.toLowerCase();
  // on teste aussi la forme sans « s / x » final (poireaux → poireau, citrons → citron)
  const singular = n.split(/\s+/).map((w) => w.replace(/[sx]$/, "")).join(" ");
  for (const [aisle, re] of RULES) if (re.test(n) || re.test(singular)) return aisle;
  return fuzzyAisle(name) ?? "other";
}

/** Nettoie un nom importé : « de farine » → « farine », « d'ail » → « ail », « des oeufs » → « oeufs ». */
export function cleanIngredientName(name: string): string {
  const t = name.trim().replace(/^(?:de la |de l['’]\s*|du |des |de |d['’]\s*)/i, "").trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : name.trim();
}
