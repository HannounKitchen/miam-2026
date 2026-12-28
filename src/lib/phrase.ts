/**
 * Dictée en phrases normales, sans IA : on ne garde que ce qu'on reconnaît
 * (produits du dictionnaire, quantités, précisions), le reste est ignoré ou signalé « pas reconnu ».
 * « au fait il me faudrait des poivrons, rouge c'est mieux » → « poivrons rouges ».
 */
import { numbers } from "@/lib/dictation";
import { norm, productAt, stem } from "@/lib/aisleWords";
import { heProductAt, isHe, isHeUnit } from "@/lib/shoppingHe";

const set = (s: string) => new Set(s.trim().split(/\s+/));
/** Forme comparable d'un mot : sans accents ni « s » final. */
const key = (w: string) => (isHe(w) ? w : stem(norm(w)));
const keys = (s: string) => new Set(s.trim().split(/\s+/).map(key));

// précisions qui s'accordent au pluriel (« poivrons, rouge » → « poivrons rouges »)
const AGREE = keys("rouge vert verte jaune blanc blanche noir noire rose orange entier entière râpé râpée haché hachée fumé fumée frais surgelé surgelée complet complète doux salé sucré moulu moulue coupé tranché cuit cuite cru crue sec séché mûr mûre rôti grillé pané mariné épluché lavé bleu");
const QUALIF = new Set([
  ...AGREE,
  ...keys("fraîche fraîches bio nature light zéro allégé demi-écrémé écrémé fin fine fins épais liquide solide congelé congelée casher kasher parve végétal végétale basmati complet congelés"),
  ...keys("אדום אדומה אדומים אדומות ירוק ירוקה ירוקים צהוב צהובה צהובים לבן לבנה לבנים שחור שחורה טרי טריה טריים קפוא קפואה קפואים אורגני טחון מעושן מתוק חריף גדול גדולים קטן קטנים"),
]);
const BEFORE = keys("gros grosse petit petite jeune beau beaux belle belles quelques");
const UNITS = keys("kg kilo g gr gramme l litre ml cl dl boîte bouteille paquet pack sachet pot tranche brique rouleau botte barquette bidon plaquette tablette douzaine filet bocal canette gousse feuille poignée pincée cuillère verre");
// mots d'une phrase normale : ni des produits, ni à signaler
const FILLER = keys(`
  au fait il me te nous vous lui leur je j tu on elle ils faut faudrait faudra falloir fallait besoin envie veux voudrais voulais aimerais aimerai vais va allons dois doit devrais
  acheter achète achetez prends prend prendre prenez ajoute ajouter ajoutez rajoute rajouter mets mettre mettez oublie oublier pense penser note noter commander ramener ramène
  le la les l un une des du de d à a aux en et ou mais donc car puis ensuite aussi également encore alors après avant sinon surtout juste vraiment bien très trop assez plutôt
  c ce ça cela cet cette ces est sont sera serait était mieux bon bonne ok oui non pas plus moins rien tout tous toute toutes peu beaucoup autre autres même
  si possible que qu qui quoi y n ne s se ai as avons avez ont peux peut pouvez pourrais aurais j'ai avec sans pour par sur dans chez lieu place genre type truc trucs chose choses
  liste courses maison magasin supermarché semaine soir matin midi demain aujourd'hui shabbat fois voilà voila euh heu hum hein enfin bref merci plaît plait stp svp moi toi mon ma mes ton ta tes notre nos
  est-ce ah oh eh tiens dis
  s'il faudrait il-te-plaît déjà toujours jamais quand comme chaque coup
  זהו וזהו הכל סיימתי
  אני אנחנו צריך צריכה צריכים רוצה רוצים תוסיף תוסיפי תקנה תקני לקנות קנה קח תביא להביא לי לנו לך את של כי אם אבל או גם וגם עוד בבקשה תודה יש אין אז אה כן לא טוב עדיף הכי אפשר קצת הרבה כמה זה זאת ואז אחר כך לשבת היום מחר בעצם כאילו
`);
const NEW_PARTITIVE = set("la l"); // « de la », « de l' » : nouvel article, pas un complément
const CARRIERS = keys("yaourt glace sorbet confiture sirop jus chips sauce soupe compote thé tisane infusion huile vinaigre farine gâteau tarte chocolat biscuit bouillon pâte purée savon shampoing gel dentifrice bougie capsule חלב שמן קמח רוטב מיץ יוגורט גלידה ריבה מרק אבקת סוכר רסק");
const FLAVOURS = keys("fraise vanille chocolat noisette menthe citron pêche pomme orange framboise abricot cerise banane mangue ananas coco miel paprika tomate poulet boeuf légume olive tournesol colza sésame pistache caramel café amande soja blé maïs riz avoine lavande שקדים סויה קוקוס זית תות וניל שוקולד לימון תפוזים תפוחים עגבניות שיבולת");

const isNum = (t: string) => /^\d+(?:[.,/]\d+)?$/.test(t);
const isUnit = (w: string) => (isHe(w) ? isHeUnit(w) : UNITS.has(key(w)));

type Tok = { raw: string; k: string; at: number; end: number };

/** Préfixes hébreux « ו » / « ה » collés au produit : « ולחם » → « לחם ». */
function unprefix(w: string): string {
  if (!/^[וה]/.test(w) || w.length < 3 || heProductAt([w], 0)) return w;
  const bare = w.slice(1);
  return heProductAt([bare], 0) || isHeUnit(bare) || /^\d/.test(bare) ? bare : w;
}

export function extractProducts(phrase: string): { items: string[]; unknown: string[] } {
  const text = numbers(phrase)
    .replace(/(\d+) (kilos?|kg|litres?|l) et demie?(?!\p{L})/giu, "$1,5 $2")
    .replace(/(?<![\p{L}])[וה][\u05D0-\u05EA]+/gu, unprefix);
  const toks: Tok[] = [...text.matchAll(/\d+(?:[.,/]\d+)?|%|[\p{L}״׳]+(?:-[\p{L}״׳]+)*/gu)].map((m) => ({
    raw: m[0],
    k: key(m[0]),
    at: m.index,
    end: m.index + m[0].length,
  }));
  // les mots composés (« demi-écrémé », « chou-fleur ») comptent pour plusieurs mots dans le dictionnaire
  const flat: string[] = [];
  const owner: number[] = [];
  toks.forEach((t, i) => (isHe(t.raw) ? [t.raw] : norm(t.raw).split(" ").map(stem)).forEach((p) => (flat.push(p), owner.push(i))));

  type Span = { from: number; to: number; head: string };
  const spans: Span[] = [];
  for (let f = 0; f < flat.length; ) {
    const i = owner[f];
    const n = isHe(flat[f]) ? heProductAt(flat, f) : productAt(flat, f);
    const prev = spans[spans.length - 1];
    // « au lieu », « lieu » : mot courant ; « poivrons… rouge », « … bleu » : précision plutôt que produit
    if (!n || (n === 1 && (FILLER.has(toks[i].k) || (prev && QUALIF.has(toks[i].k))))) {
      f++;
      continue;
    }
    const to = owner[f + n - 1] + 1;
    f += n;
    if (prev && i < prev.to) continue;
    const gap = toks.slice(prev?.to ?? i, i);
    const tight = prev && !/[,.;!?\n]/.test(text.slice(toks[prev.to - 1].end, toks[i].at));
    const link = gap.map((t) => t.raw.toLowerCase());
    const complement =
      tight &&
      link.length > 0 &&
      link.length <= 2 &&
      ["de", "d", "à", "au", "aux", "en"].includes(link[0]) &&
      (link.length === 1 || (link[0] === "à" && NEW_PARTITIVE.has(link[1])));
    const flavour = tight && !gap.length && CARRIERS.has(prev.head) && FLAVOURS.has(toks[i].k);
    if (prev && (complement || flavour)) prev.to = to;
    else spans.push({ from: i, to, head: toks[i].k });
  }

  // quantité placée avant le produit : « 2 paquets de », « un peu de », « 3 gros »
  const starts = spans.map((s, n) => {
    const min = n ? spans[n - 1].to : 0;
    let b = s.from;
    while (b > min) {
      const t = toks[b - 1];
      const link = ["de", "d"].includes(t.raw.toLowerCase()) && b - 2 >= min && (isUnit(toks[b - 2].raw) || isNum(toks[b - 2].raw) || toks[b - 2].k === "peu");
      const peu = t.k === "peu" && b - 2 >= min && ["un", "1"].includes(toks[b - 2].raw.toLowerCase());
      if (peu) b -= 2;
      // « type 55 » appartient au produit d'avant ; « l' » est un article, pas des litres
      else if (isNum(t.raw) && b - 2 >= min && toks[b - 2].k === "type") break;
      else if (link || isNum(t.raw) || (isUnit(t.raw) && (t.k !== "l" || (b - 2 >= min && isNum(toks[b - 2].raw)))) || BEFORE.has(t.k)) b--;
      else break;
    }
    return b;
  });

  const unknown: string[] = [];
  let loose: Tok[] = [];
  const flush = () => {
    if (loose.length) unknown.push(text.slice(loose[0].at, loose[loose.length - 1].end));
    loose = [];
  };
  /** Mots entre deux produits : précisions et quantité dite après coup, le reste est signalé. */
  const rest = (from: number, to: number, item: { qty: string; words: string[]; extra: string[] } | null) => {
    for (let i = from; i < to; i++) {
      const t = toks[i];
      const next = toks[i + 1];
      if (item && QUALIF.has(t.k)) {
        const plural = /[sx]$/i.test(item.words[0]) && AGREE.has(t.k) && !/[sx]$/i.test(t.raw);
        item.extra.push(t.raw.toLowerCase() + (plural ? "s" : ""));
      } else if (item && isNum(t.raw) && next?.raw === "%") { item.extra.push(`${t.raw} %`); i++; }
      else if (item && t.k === "type" && next && isNum(next.raw)) { item.extra.push(`type ${next.raw}`); i++; }
      else if (item && isNum(t.raw)) {
        const unit = next && i + 1 < to && isUnit(next.raw) ? next.raw : "";
        if (!item.qty && (unit || t.raw !== "1")) item.qty = unit ? `${t.raw} ${unit}${isHe(unit) ? "" : /^[aeiouéèhœ]/i.test(item.words[0]) ? " d'" : " de"}` : t.raw;
        if (unit) i++;
      } else if (FILLER.has(t.k) || isUnit(t.raw) || BEFORE.has(t.k) || t.raw === "%" || t.raw.length < 2) flush();
      else {
        loose.push(t);
        continue;
      }
      flush();
    }
    flush();
  };

  const built = spans.map((s, n) => ({
    qty: starts[n] < s.from ? text.slice(toks[starts[n]].at, toks[s.from].at).trim() : "",
    words: [text.slice(toks[s.from].at, toks[s.to - 1].end)],
    extra: [] as string[],
  }));
  rest(0, spans.length ? starts[0] : toks.length, null);
  spans.forEach((s, n) => rest(s.to, n + 1 < spans.length ? starts[n + 1] : toks.length, built[n]));

  return {
    items: built.map((b) => [b.qty, ...b.words, ...b.extra].filter(Boolean).join(" ").replace(/d['’] /g, "d'")),
    unknown,
  };
}

/** La saisie ressemble à une phrase (« il me faut… ») plutôt qu'à une liste. */
export const isSentence = (t: string) => /(?<![\p{L}])(il (me|nous) f|il faut|il faudrait|j['’]ai besoin|je (veux|voudrais)|ajoute|rajoute|pense à|אני צריך|צריך|תוסיף)/iu.test(t);
