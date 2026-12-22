// -----------------------------------------------------------------------------
// Estimation automatique des nutriments (calories + protéines) par portion.
// Aucune donnée source : on estime à partir de la liste d'ingrédients, d'une
// petite table d'aliments (valeurs pour 100 g) et d'une conversion des unités.
// C'est volontairement approximatif — d'où la mention « estimées automatiquement ».
// -----------------------------------------------------------------------------

export interface IngredientLike {
  quantity?: string | null;
  unit?: string | null;
  name_fr?: string | null;
}
export interface IngredientSectionLike {
  items: IngredientLike[];
}

export interface NutritionEstimate {
  kcal: number;
  protein: number;
}

// kcal et protéines (g) pour 100 g, + poids d'une pièce (g) et densité (g/ml).
type Food = {
  re: RegExp;
  kcal: number;
  prot: number;
  piece?: number; // poids d'une unité quand comptée à la pièce
  dens?: number; // g par ml (liquides)
};

// Ordre important : le plus spécifique d'abord.
const FOODS: Food[] = [
  // Matières grasses
  { re: /huile/, kcal: 884, prot: 0, dens: 0.92 },
  { re: /beurre/, kcal: 749, prot: 0.8, piece: 15 },
  { re: /margarine/, kcal: 717, prot: 0.2 },
  // Mélange de noix (avant « noix » et « amande »)
  { re: /fruits\s*a\s*coques?|oleagineux/, kcal: 630, prot: 17, dens: 0.55 },
  { re: /poudre\s*d.?\s*amandes?|amandes?\s*en\s*poudre/, kcal: 610, prot: 21, dens: 0.45 },
  // Sucres & co
  { re: /sucre\s*glace|sucre/, kcal: 400, prot: 0, piece: 5, dens: 0.85 },
  { re: /cassonade|vergeoise/, kcal: 380, prot: 0 },
  { re: /miel/, kcal: 304, prot: 0.3, dens: 1.4 },
  { re: /sirop|sylan|silan|melasse|mélasse/, kcal: 300, prot: 0, dens: 1.3 },
  { re: /confiture/, kcal: 250, prot: 0.4 },
  // Chocolat / cacao
  { re: /chocolat\s*blanc/, kcal: 540, prot: 6 },
  { re: /chocolat|cacao|pepites/, kcal: 540, prot: 6, dens: 0.7 },
  // Œufs
  { re: /^jaunes?$|jaunes?\s*d.?\s*(oeuf|œuf)/, kcal: 322, prot: 16, piece: 18 },
  { re: /^blancs?$|blancs?\s*d.?\s*(oeuf|œuf)/, kcal: 52, prot: 11, piece: 33 },
  { re: /oeuf|œuf/, kcal: 143, prot: 13, piece: 55 },
  // Laitages
  { re: /lait\s*de\s*coco/, kcal: 230, prot: 2.3, dens: 1 },
  { re: /lait\s*concentre|concentré/, kcal: 320, prot: 8, dens: 1.1 },
  { re: /lait/, kcal: 48, prot: 3.3, dens: 1.03 },
  { re: /creme\s*fraiche|crème|creme/, kcal: 290, prot: 2.4, dens: 1 },
  { re: /yaourt|yogourt|fromage\s*blanc/, kcal: 90, prot: 5 },
  { re: /mascarpone/, kcal: 430, prot: 4 },
  { re: /ricotta/, kcal: 170, prot: 11 },
  { re: /mozzarella|emmental|gruyere|gruyère|parmesan|comte|comté|cheddar|fromage\s*rape|fromage/, kcal: 350, prot: 25 },
  // Farines / féculents secs
  { re: /farine|maizena|fecule|fécule/, kcal: 364, prot: 10, dens: 0.55 },
  { re: /semoule|couscous|boulgour|boulghour/, kcal: 350, prot: 12, dens: 0.75 },
  { re: /chapelure|panure/, kcal: 380, prot: 12, dens: 0.45 },
  { re: /riz/, kcal: 350, prot: 7, dens: 0.85 },
  { re: /pates|pâtes|vermicelle|spaghetti|nouille/, kcal: 360, prot: 12 },
  { re: /pain/, kcal: 265, prot: 9 },
  { re: /flocons?\s*d.?\s*avoine|avoine/, kcal: 370, prot: 13, dens: 0.4 },
  // Levures / poudres (négligeable mais présent)
  { re: /levure|bicarbonate|sel|poivre|epice|épice|cannelle|cumin|curcuma|paprika|vanille|muscade/, kcal: 0, prot: 0, piece: 3 },
  // Viandes
  { re: /boeuf|bœuf|steak|bavette|paleron|viande\s*hachee|viande\s*hachée|viande/, kcal: 250, prot: 26 },
  { re: /veau/, kcal: 230, prot: 24 },
  { re: /agneau|mouton/, kcal: 290, prot: 25 },
  { re: /poulet|dinde|volaille|escalope/, kcal: 165, prot: 27 },
  { re: /merguez|saucisse|chorizo/, kcal: 320, prot: 18 },
  { re: /foie/, kcal: 170, prot: 20 },
  // Poissons
  { re: /saumon/, kcal: 208, prot: 20 },
  { re: /thon/, kcal: 180, prot: 25 },
  { re: /sardine|anchois/, kcal: 200, prot: 21 },
  { re: /cabillaud|colin|merlu|dorade|bar|poisson|crevette|gambas/, kcal: 110, prot: 20 },
  // Légumineuses & noix
  { re: /pois\s*chiche|houmous|hommous/, kcal: 160, prot: 9 },
  { re: /lentille/, kcal: 115, prot: 9 },
  { re: /haricot|feve|fève/, kcal: 120, prot: 8 },
  { re: /amande/, kcal: 600, prot: 21, piece: 1, dens: 0.55 },
  { re: /noisette/, kcal: 630, prot: 15, dens: 0.55 },
  { re: /noix\s*de\s*coco|coco\s*rape|coco\s*râpé/, kcal: 650, prot: 7 },
  { re: /noix|pecan|pécan/, kcal: 650, prot: 15, dens: 0.5 },
  { re: /cacahuete|cacahuète|arachide/, kcal: 570, prot: 25 },
  { re: /pistache/, kcal: 560, prot: 20 },
  { re: /sesame|sésame|tahin|tehina/, kcal: 570, prot: 17 },
  { re: /graine|tournesol|lin/, kcal: 550, prot: 20 },
  // Fruits secs & frais
  { re: /datte/, kcal: 282, prot: 2.5, piece: 8 },
  { re: /raisin\s*sec|cranberr|airelle|abricot\s*sec|pruneau/, kcal: 300, prot: 3 },
  { re: /banane/, kcal: 90, prot: 1.1, piece: 120 },
  { re: /pomme\b|poire/, kcal: 55, prot: 0.3, piece: 150 },
  { re: /citron|lime/, kcal: 30, prot: 1, piece: 100 },
  { re: /orange|clementine|clémentine|pamplemousse/, kcal: 45, prot: 1, piece: 130 },
  { re: /fraise|framboise|myrtille|fruits\s*rouges/, kcal: 50, prot: 1 },
  { re: /abricot|peche|pêche|prune/, kcal: 50, prot: 1, piece: 60 },
  // Légumes
  { re: /pomme\s*de\s*terre|patate/, kcal: 80, prot: 2, piece: 150 },
  { re: /patate\s*douce/, kcal: 90, prot: 1.6, piece: 180 },
  { re: /oignon|echalote|échalote/, kcal: 40, prot: 1.1, piece: 110 },
  { re: /ail/, kcal: 130, prot: 6, piece: 5 },
  { re: /tomate/, kcal: 20, prot: 0.9, piece: 120 },
  { re: /carotte/, kcal: 40, prot: 0.9, piece: 70 },
  { re: /courgette/, kcal: 17, prot: 1.2, piece: 200 },
  { re: /aubergine/, kcal: 25, prot: 1, piece: 250 },
  { re: /poivron/, kcal: 30, prot: 1, piece: 150 },
  { re: /chou-?fleur|brocoli/, kcal: 30, prot: 2.5, piece: 500 },
  { re: /chou/, kcal: 25, prot: 1.3, piece: 800 },
  { re: /epinard|épinard|blette|salade|laitue|roquette/, kcal: 25, prot: 2.5 },
  { re: /champignon/, kcal: 25, prot: 3 },
  { re: /concombre/, kcal: 15, prot: 0.6, piece: 300 },
  { re: /poireau/, kcal: 30, prot: 1.5, piece: 150 },
  { re: /petit[s]?\s*pois/, kcal: 80, prot: 5 },
  { re: /mais|maïs/, kcal: 90, prot: 3 },
  { re: /olive/, kcal: 150, prot: 1 },
  { re: /persil|coriandre|menthe|basilic|aneth|ciboulette|herbe|thym|laurier|romarin/, kcal: 0, prot: 0 },
  // Liquides divers
  { re: /vin|biere|bière|rhum|liqueur|alcool/, kcal: 85, prot: 0, dens: 0.99 },
  { re: /bouillon|fond\s*de/, kcal: 10, prot: 0.5, dens: 1 },
  { re: /jus\s*d|jus\b/, kcal: 45, prot: 0.5, dens: 1 },
  { re: /eau/, kcal: 0, prot: 0, dens: 1 },
];

const UNIT_ML: Record<string, number> = {
  l: 1000, litre: 1000, litres: 1000,
  dl: 100, cl: 10, ml: 1,
  verre: 200, verres: 200, tasse: 240, tasses: 240, mug: 240, bol: 350,
  cas: 15, cs: 15, cuilleresoupe: 15, cuilleresasoupe: 15, cuillereasoupe: 15, cuilleresoupebombee: 18,
  cac: 5, cc: 5, cuilleredcafe: 5, cuillerecafe: 5, cuilleresacafe: 5, cuillereacafe: 5,
  pincee: 1, trait: 3, filet: 5,
};
const UNIT_G: Record<string, number> = {
  g: 1, gr: 1, gramme: 1, grammes: 1, mg: 0.001, kg: 1000, kilo: 1000, kilos: 1000, kilogramme: 1000,
  sachet: 10, sachets: 10, noix: 15, noisette: 10, boite: 400, boîte: 400, boites: 400,
  tranche: 25, tranches: 25, feuille: 2, feuilles: 2, botte: 100, bouquet: 30, gousse: 5, gousses: 5,
  branche: 10, brin: 2,
};

function strip(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[().,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Convertit une quantité texte en nombre (fractions, décimales, intervalles, ½…).
function parseQty(raw: string): number | null {
  if (!raw) return null;
  let s = raw
    .trim()
    .replace(/½/g, " 1/2")
    .replace(/¼/g, " 1/4")
    .replace(/¾/g, " 3/4")
    .replace(/⅓/g, " 1/3")
    .replace(/⅔/g, " 2/3")
    .replace(",", ".");
  // intervalle « 1 à 2 » / « 2-3 » → moyenne
  const range = s.match(/(\d+(?:\.\d+)?)\s*(?:a|à|-|–|\/|ou)\s*(\d+(?:\.\d+)?)/i);
  if (range && !s.includes("/")) {
    return (parseFloat(range[1]) + parseFloat(range[2])) / 2;
  }
  // entier + fraction « 1 1/2 »
  const mixed = s.match(/(\d+)\s+(\d+)\s*\/\s*(\d+)/);
  if (mixed) return parseInt(mixed[1]) + parseInt(mixed[2]) / parseInt(mixed[3]);
  // fraction simple « 1/2 »
  const frac = s.match(/(\d+)\s*\/\s*(\d+)/);
  if (frac) return parseInt(frac[1]) / parseInt(frac[2]);
  const dec = s.match(/\d+(?:\.\d+)?/);
  if (dec) return parseFloat(dec[0]);
  return null;
}

function unitNorm(raw: string): string {
  // On garde le « s » final : « c. à s. » donne « cas » (et non « ca »). Le pluriel est géré à la recherche.
  return strip(raw).replace(/\./g, "").replace(/\s/g, "");
}

function matchFood(nameFr: string): Food | null {
  const n = strip(nameFr);
  for (const f of FOODS) if (f.re.test(n)) return f;
  return null;
}

function gramsFor(qty: number, unitRaw: string, unitForName: string, food: Food): number {
  const sing = unitForName.replace(/s$/, "");
  for (const u of [unitForName, sing]) {
    if (u && UNIT_G[u] != null) return qty * UNIT_G[u];
    if (u && UNIT_ML[u] != null) return qty * UNIT_ML[u] * (food.dens ?? 1);
  }
  // sans unité (ou unité inconnue) → compté à la pièce
  return qty * (food.piece ?? 80);
}

/** Estime les nutriments par portion. Renvoie null si pas assez d'infos. */
export function estimateNutrition(
  sections: IngredientSectionLike[],
  servings: number | null | undefined,
): NutritionEstimate | null {
  const serv = servings && servings > 0 ? servings : null;
  if (!serv) return null;

  let totalKcal = 0;
  let totalProt = 0;
  let matched = 0;
  let count = 0;

  for (const sec of sections) {
    for (const it of sec.items) {
      const name = it.name_fr || "";
      if (!name.trim()) continue;
      count++;
      const food = matchFood(name);
      if (!food) continue;
      const qty = parseQty(it.quantity || "") ?? 1;
      const uForName = unitNorm(it.unit || "");
      const grams = gramsFor(qty, it.unit || "", uForName, food);
      if (!isFinite(grams) || grams <= 0) continue;
      totalKcal += (grams / 100) * food.kcal;
      totalProt += (grams / 100) * food.prot;
      matched++;
    }
  }

  // Trop peu d'ingrédients reconnus → on préfère ne rien afficher.
  if (count === 0 || matched / count < 0.4) return null;

  const kcal = Math.round(totalKcal / serv / 5) * 5; // arrondi à 5 kcal
  const protein = Math.round(totalProt / serv);
  if (kcal <= 0) return null;
  return { kcal, protein };
}
