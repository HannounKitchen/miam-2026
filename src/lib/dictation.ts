/**
 * Découpage d'une phrase dictée (ou tapée d'un trait) en articles de courses, sans IA :
 * « dix boîtes de thon 5 papiers toilette et du lait » → « 10 boîtes de thon », « 5 papiers toilette », « lait ».
 * Fonctionne en français, en hébreu et avec les deux mélangés.
 */
import { heAisle, heProductAt, isHe } from "@/lib/shoppingHe";
import { norm, productAt, stem } from "@/lib/aisleWords";
import { aisleOf, type Aisle } from "@/lib/aisles";
import { splitList } from "@/lib/shopping";

/* ---------- nombres dits en toutes lettres ---------- */
const FR_NUM: Record<string, number> = {
  un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10,
  onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, trente: 30,
  quarante: 40, cinquante: 50, soixante: 60, cent: 100,
};
const HE_NUM: Record<string, number> = {
  "אחד": 1, "אחת": 1, "שני": 2, "שתי": 2, "שניים": 2, "שתיים": 2, "שלוש": 3, "שלושה": 3, "שלושת": 3,
  "ארבע": 4, "ארבעה": 4, "חמש": 5, "חמישה": 5, "שש": 6, "שישה": 6, "שבע": 7, "שבעה": 7, "שמונה": 8,
  "תשע": 9, "תשעה": 9, "עשר": 10, "עשרה": 10, "עשרים": 20, "שלושים": 30, "ארבעים": 40, "חמישים": 50,
};

export function numbers(text: string): string {
  return (
    text
      // « vingt-cinq », « vingt et un », « dix-huit »
      .replace(
        /(?<![\p{L}\d])(dix|vingt|trente|quarante|cinquante)(?:[- ]et[- ]|[- ])(un|une|deux|trois|quatre|cinq|six|sept|huit|neuf)(?![\p{L}-])/giu,
        (_, a: string, b: string) => String(FR_NUM[a.toLowerCase()] + FR_NUM[b.toLowerCase()]),
      )
      .replace(/(?<![\p{L}\d])(un|une) demie?(?![\p{L}-])/giu, "1/2")
      .replace(/(?<![\p{L}-])(\p{L}+)(?![\p{L}-])/gu, (w: string, _g: string, at: number, all: string) => {
        const k = w.toLowerCase();
        if (/^(un|une)$/.test(k) && /^\s+peu(?!\p{L})/iu.test(all.slice(at + w.length))) return w; // « un peu de sel »
        return String(FR_NUM[k] ?? HE_NUM[w] ?? w);
      })
  );
}

/* ---------- séparations ---------- */
const UNIT =
  "(?:kg|kilos?|g|gr|grammes?|l|litres?|ml|cl|dl|%|ק״ג|קילו|גרם|ליטר|מל|מ״ל)";
// Après ces mots, un nombre fait partie de l'article : « paquet de 10 », « farine type 55 », « 2 à 3 »
const KEEP_BEFORE = /(?:^|\s)(?:de|d['’]|à|a|par|x|type|t|n°|numéro|ou|et|pour|של|סוג)$/i;

/** Coupe devant chaque nouvelle quantité : « 10 boîtes de thon 5 savons » → deux articles. */
function atNumbers(part: string): string[] {
  const out: string[] = [];
  let start = 0;
  const re = /(?<=\s)\d+(?:[.,/]\d+)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(part))) {
    const before = part.slice(start, m.index).trim();
    const after = part.slice(m.index + m[0].length);
    if (!before || KEEP_BEFORE.test(before) || /^\d+(?:[.,/]\d+)?$/.test(before)) continue;
    // « coca 1,5 litre », « crème 30 % » : la mesure finale décrit l'article
    if (new RegExp(`^\\s*${UNIT}\\s*$`, "i").test(after) || /^\s*%/.test(after)) continue;
    out.push(before);
    start = m.index;
  }
  out.push(part.slice(start).trim());
  return out;
}

/* ---------- produits dits à la suite, sans pause : « tomate poivron oignon » ---------- */
const set = (s: string) => new Set(s.split(" "));
// « yaourt fraise », « huile tournesol » : un parfum après ces produits reste avec eux
const CARRIERS = set(
  "yaourt glace sorbet confiture sirop jus chip sauce soupe compote the tisane infusion huile vinaigre farine lait creme gateau tarte chocolat biscuit bouillon pate puree savon shampoing shampooing gel dentifrice bougie capsule sucre חלב שמן קמח רוטב מיץ יוגורט גלידה ריבה מרק אבקת סוכר רסק",
);
const FLAVOURS = set(
  "fraise vanille chocolat noisette menthe citron peche pomme orange framboise abricot cerise banane mangue ananas coco miel paprika tomate poulet boeuf legume olive tournesol colza sesame pistache caramel cafe amande soja ble mais riz avoine lavande rose שקדים סויה קוקוס זית תות וניל שוקולד לימון תפוזים תפוחים עגבניות שיבולת",
);
const LINK = set("de d a au aux en sans pour avec");
const ARTICLE = set("du des le la les l");

function atProducts(part: string): string[] {
  const found = [...part.matchAll(/[\p{L}\p{N}״׳]+/gu)];
  const toks = found.map((m) => (isHe(m[0]) ? m[0] : /^sucrée?s?$/i.test(m[0]) ? "_" : stem(norm(m[0]))));
  const cuts: number[] = [];
  let head = ""; // premier produit de l'article en cours
  for (let i = 0; i < toks.length; ) {
    const n = isHe(toks[i]) ? heProductAt(toks, i) : productAt(toks, i);
    if (!n) {
      i++;
      continue;
    }
    let start = i;
    while (start > 0 && ARTICLE.has(toks[start - 1])) start--; // « lait des œufs » : « des » va avec les œufs
    const linked = start > 0 && LINK.has(toks[start - 1]);
    const flavour = n === 1 && start === i && CARRIERS.has(head) && FLAVOURS.has(toks[i]);
    if (head && !linked && !flavour) {
      cuts.push(found[start].index);
      head = toks[i];
    } else if (!head) head = toks[i];
    i += n;
  }
  return [0, ...cuts].map((from, k) => part.slice(from, cuts[k]).trim());
}

/** « חלב ולחם » → deux articles, seulement si le mot après le ו est un produit connu. */
function atVav(part: string): string[] {
  const words = part.split(" ");
  const out: string[][] = [[]];
  for (const w of words) {
    const cur = out[out.length - 1];
    const bare = w.slice(1);
    if (cur.length && w.startsWith("ו") && bare.length > 1 && (/^\d/.test(bare) || (heAisle(bare) !== "other" && heAisle(w.slice(0)) !== "other"))) out.push([bare]);
    else cur.push(w);
  }
  return out.map((g) => g.join(" "));
}

const FILLER =
  /^(?:(?:alors|euh+|heu+|bon|ok|et|puis|aussi|ensuite|après|j['’]ai besoin(?: de(?= )| d['’])?|il (?:me|nous) faut|il faut|ajoute[rz]?|rajoute[rz]?|je veux|אז|אה+|וגם|גם|תוסיף|תוסיפי|צריך|צריכים)(?:\s+|(?<=['’])))+/i;

export function splitDictation(text: string): string[] {
  const t = numbers(
    text
      .replace(/(\p{L})\.(\s|$)/gu, "$1\n")
      .replace(/(?<![\p{L}])(?:virgule|à la ligne|point final|פסיק)(?![\p{L}])/giu, "\n"),
  )
    .replace(/\s+(?:et aussi|et puis|puis|ensuite|וגם|אחר כך|ואז)\s+/giu, "\n")
    .replace(/\s+et\s+(?!demie?(?!\p{L})|quart(?!\p{L}))/giu, "\n");

  return splitList(
    t
      // « 1 kilo et demi » → « 1,5 kilo »
      .replace(/(\d+) (kilos?|kg|litres?|l) et demie?(?!\p{L})/giu, "$1,5 $2"),
  )
    .flatMap(atNumbers)
    .flatMap(atVav)
    .flatMap(atProducts)
    .map((x) => {
      let s = x.replace(/[.!?]+$/, "").trim().replace(FILLER, "").trim();
      // hébreu : « חלה אחת » → « 1 חלה »
      s = s.replace(/^(\D*?[\u05D0-\u05EA])\s+1$/u, "1 $1");
      // « du lait », « des oeufs » → sans l'article
      return s.replace(/^(?:de la |de l['’]\s*|du |des |le |la |les |l['’]\s*)/i, "").trim();
    })
    .filter((x) => x && !/^\d+(?:[.,/]\d+)?$/.test(x));
}

/** Rayon : une « boîte » ou « conserve » de poisson ou de viande va à l'épicerie, pas au rayon frais. */
export function dictatedAisle(name: string, unit: string): Aisle {
  const a = aisleOf(name);
  return a === "meat" && /^(bo[iî]tes?|conserves?|קופס)/i.test(unit) ? "grocery" : a;
}
