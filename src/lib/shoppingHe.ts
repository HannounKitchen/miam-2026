/**
 * Liste de courses en hébreu : mêmes services qu'en français
 * (rayon automatique, quantité et unité reconnues, articles identiques regroupés).
 */
import type { Aisle } from "@/lib/aisles";
import pairs from "@/lib/heNouns.json";

// Un article par virgule, au singulier ou au pluriel ; les expressions les plus longues l'emportent.
const DATA: Record<Exclude<Aisle, "other">, string> = {
  produce:
    "עגבנייה,עגבניה,עגבניות,עגבניות שרי,מלפפון,מלפפונים,בצל,בצלים,בצל ירוק,שום,גזר,גזרים,תפוח אדמה,תפוחי אדמה,תפוא,בטטה,בטטות,קישוא,קישואים,חציל,חצילים,פלפל אדום,פלפל ירוק,פלפל צהוב,פלפלים,גמבה,פלפל חריף,כרוב,כרובית,ברוקולי,חסה,תרד,מנגולד,כרישה,כרישות,סלרי,פטרוזיליה,כוסברה,נענע,בזיליקום,שמיר,עירית,תימין,רוזמרין,ג׳ינג׳ר,זנגוויל,פטריות,פטרייה,דלעת,דלורית,סלק,צנון,צנונית,שומר,אבוקדו,לימון,לימונים,ליים,תפוז,תפוזים,קלמנטינה,קלמנטינות,אשכולית,תפוח,תפוחים,אגס,אגסים,בננה,בננות,תות,תותים,תות שדה,פטל,אוכמניות,דובדבנים,משמש,משמשים,אפרסק,אפרסקים,שזיף,שזיפים,ענבים,אבטיח,מלון,אננס,מנגו,רימון,רימונים,תאנים,קיווי,שעועית ירוקה,אפונה טרייה,ירקות,פירות,עשבי תיבול",
  meat:
    "בשר,בשר טחון,בשר בקר,בקר,עגל,כבש,טלה,עוף,פרגית,פרגיות,חזה עוף,שוקיים,כרעיים,כנפיים,שניצל,הודו,ברווז,אנטריקוט,סטייק,צלי,אסאדו,כתף,שריר,כבד,נקניק,נקניקיות,נקניקייה,מרגז,קבב,קציצות,המבורגר,דג,דגים,סלמון,טונה טרייה,דניס,לברק,בקלה,אמנון,מושט,נסיכת הנילוס,קרפיון,בורי,פילה",
  fresh:
    "חלב,שמנת,שמנת מתוקה,שמנת חמוצה,חמאה,מרגרינה,גבינה,גבינה לבנה,גבינה צהובה,גבינת שמנת,בולגרית,פטה,מוצרלה,פרמזן,ריקוטה,מסקרפונה,קוטג׳,קוטג,יוגורט,לבן,אשל,ביצה,ביצים,חלמון,חלבון,שמרים טריים,חומוס מוכן,טופו,גלידה,בצק קפוא,ירקות קפואים,מעדן",
  grocery:
    "קמח,קמח מצה,סוכר,סוכר חום,אבקת סוכר,סוכר וניל,מלח,פלפל שחור,שמן,שמן זית,שמן קנולה,חומץ,אורז,פסטה,ספגטי,אטריות,אטריות אורז,קוסקוס,בורגול,קינואה,פתיתים,סולת,עדשים,חומוס,גרגרי חומוס,שעועית,אפונה,שקדים,אגוזים,אגוזי מלך,פקאן,לוז,פיסטוק,בוטנים,קשיו,צימוקים,תמרים,שוקולד,קקאו,וניל,תמצית וניל,קינמון,פפריקה,כמון,כורכום,תבלינים,קארי,זעתר,סומק,הל,אגוז מוסקט,דבש,סילאן,סירופ,ריבה,טחינה,רוטב,רוטב סויה,רוטב עגבניות,רסק עגבניות,רסק,חרדל,קטשופ,מיונז,קופסת טונה,טונה,תירס,זיתים,מלפפונים חמוצים,שימורים,אבקת אפייה,אבקת מרק,סודה לשתייה,שמרים,שמרים יבשים,ג׳לטין,קורנפלור,עמילן,פירורי לחם,שומשום,פרג,קוקוס,חלב קוקוס,קרם קוקוס,תה,קפה,מים,מיץ,יין,בירה,עראק,עוגיות,קורנפלקס,דגנים,שיבולת שועל,חטיפים,במבה,ביסלי,מצה,מצות",
  home:
    "נייר טואלט,מגבות נייר,נייר סופג,נייר אפייה,נייר כסף,ניילון נצמד,שקיות אשפה,שקיות זבל,אקונומיקה,סבון כלים,נוזל כלים,אבקת כביסה,נוזל כביסה,מרכך כביסה,סבון,שמפו,משחת שיניים,מברשת שיניים,מטליות,מגבונים,חיתולים,ספוג,כוסות חד פעמי,צלחות חד פעמי,חד פעמי,סכו״ם,מפיות,טישו,נרות,גפרורים,סוללות,נורה,דאודורנט,פדים,טמפונים",
  bakery:
    "לחם,חלה,חלות,פיתה,פיתות,באגט,לחמניה,לחמניות,לחמנייה,בייגל,טורטיה,טורטיות,בצק עלים,בצק פילו,עלי בריק,דפי אורז,עוגה,קרואסון,רוגלך,בורקס",
};

export const isHe = (t: string) => /[\u05D0-\u05EA]/.test(t);

const clean = (t: string) =>
  t.replace(/[\u0591-\u05C7]/g, "").replace(/["״]/g, "״").replace(/['׳]/g, "׳").replace(/[.,()]/g, " ").replace(/\s+/g, " ").trim();

const SING = new Map<string, string>((pairs as [string, string][]).map(([one, many]) => [clean(many), clean(one)]));
for (const [many, one] of [
  ["עגבניות", "עגבנייה"], ["עגבניה", "עגבנייה"], ["תפוזים", "תפוז"], ["בננות", "בננה"], ["תותים", "תות"], ["משמשים", "משמש"], ["אפרסקים", "אפרסק"],
  ["שזיפים", "שזיף"], ["רימונים", "רימון"], ["חלות", "חלה"], ["לחמניות", "לחמנייה"], ["לחמניה", "לחמנייה"], ["טורטיות", "טורטיה"], ["נקניקיות", "נקניקייה"], ["קלמנטינות", "קלמנטינה"],
]) SING.set(many, one);

/** Clé pour regrouper : « עגבניות » et « עגבנייה » sont le même article. */
export function heNameKey(name: string): string {
  const t = clean(name);
  return SING.get(t) ?? t.split(" ").map((w) => SING.get(w) ?? w).join(" ");
}

let index: { key: string; aisle: Aisle }[] | null = null;
function entries() {
  if (index) return index;
  index = [];
  for (const [aisle, list] of Object.entries(DATA)) for (const w of list.split(",")) index.push({ key: clean(w), aisle: aisle as Aisle });
  return index.sort((a, b) => b.key.length - a.key.length);
}

/** Rayon d'un article écrit en hébreu (les préfixes ה / ו sont tolérés). */
export function heAisle(name: string): Aisle {
  const forms = [clean(name), heNameKey(name)];
  for (const e of entries()) {
    const re = new RegExp(`(^| )[הו]?${e.key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($| )`);
    if (forms.some((f) => re.test(f))) return e.aisle;
  }
  return "other";
}

const UNIT_GROUPS = [
  ["גרם", "גר׳", "ג׳", "gr", "g"],
  ["ק״ג", "קילו", "קילוגרם", "קג"],
  ["מ״ל", "מל"],
  ["ליטר", "ליטרים"],
  ["כף", "כפות"],
  ["כפית", "כפיות"],
  ["כוס", "כוסות"],
  ["שן", "שיני", "שיניים"],
  ["קופסה", "קופסא", "קופסת", "קופסאות", "קופסות"],
  ["חבילה", "חבילת", "חבילות"],
  ["שקית", "שקיות"],
  ["צרור", "צרורות"],
  ["בקבוק", "בקבוקים", "בקבוקי"],
  ["פרוסה", "פרוסות"],
  ["קורט", "קורטים"],
];
const UNIT = new Map(UNIT_GROUPS.flatMap((g) => g.map((u) => [u, g[0]] as const)));
export const heUnitKey = (u: string) => UNIT.get(clean(u)) ?? clean(u);

/** « 200 גרם קמח », « 3 גזרים », « חצי קילו עגבניות ». */
export function parseManualHe(text: string): { name: string; quantity: string; unit: string } {
  let words = clean(text).split(" ");
  let quantity = "";
  if (/^\d+(?:[.,/]\d+)?$/.test(words[0])) quantity = words.shift()!;
  else if (words[0] === "חצי" || words[0] === "רבע") quantity = words.shift() === "חצי" ? "1/2" : "1/4";
  let unit = "";
  if (quantity && words.length > 1 && UNIT.has(words[0])) unit = words.shift()!;
  if (words.length > 1 && words[0] === "של") words = words.slice(1);
  return { name: words.join(" "), quantity, unit };
}

/** Nombre de mots de l'article connu qui commence à `from` (0 : aucun). Sert à couper une dictée. */
export function heProductAt(words: string[], from: number): number {
  for (let n = Math.min(3, words.length - from); n > 0; n--) {
    const t = words.slice(from, from + n).join(" ");
    const forms = [clean(t), heNameKey(t)];
    if (entries().some((e) => forms.includes(e.key))) return n;
  }
  return 0;
}

/** Ce mot est-il une unité (« קופסאות », « קילו »…) ? */
export const isHeUnit = (w: string) => UNIT.has(clean(w));
