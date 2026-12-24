import { cookies, headers } from "next/headers";
import type { Lang, RecipeDifficulty } from "@/lib/types";

export const LANG_COOKIE = "hk_lang";

/** Langue courante : celle de l'adresse (/he/…, signalée par le proxy), sinon le cookie (fr par défaut). Côté serveur. */
export async function getLang(): Promise<Lang> {
  if ((await headers()).get("x-hk-lang") === "he") return "he";
  const store = await cookies();
  return store.get(LANG_COOKIE)?.value === "he" ? "he" : "fr";
}

export const isRtl = (lang: Lang) => lang === "he";

/** Chaînes d'interface (hors contenu des recettes, qui vient de la base). */
const UI = {
  "brand.tagline_kicker": { fr: "Cuisine de famille", he: "מטבח משפחתי" },
  "home.tagline": {
    fr: "Des plats français, séfarades, ashkénazes et du Moyen-Orient, à cuisiner, transmettre et partager.",
    he: "מנות צרפתיות, ספרדיות, אשכנזיות ומהמזרח התיכון — לבשל, להעביר הלאה ולחלוק.",
  },
  "home.browse": { fr: "Parcourir les recettes", he: "עיון במתכונים" },
  "home.random": { fr: "Une recette au hasard", he: "מתכון אקראי" },
  "home.featured": { fr: "À la une", he: "מומלצים" },
  "home.latest": { fr: "Dernières recettes", he: "מתכונים אחרונים" },
  "home.byCategory": { fr: "Parcourir par catégorie", he: "עיון לפי קטגוריה" },
  "home.seeAll": { fr: "Tout voir →", he: "← לכל המתכונים" },
  "home.holidays": { fr: "Cuisiner pour les fêtes", he: "לבשל לחגים" },
  "home.popular": { fr: "Les plus appréciées", he: "האהובים ביותר" },
  "home.popularSub": {
    fr: "Les recettes les plus consultées et aimées par la communauté — un bon point de départ.",
    he: "המתכונים הנצפים והאהובים ביותר — נקודת פתיחה מצוינת.",
  },
  "about.kicker": { fr: "À propos", he: "אודות" },
  "about.title": { fr: "Une cuisine de famille", he: "מטבח של משפחה" },
  "about.body": {
    fr: "De génération en génération, la famille Hannoun réunit ses recettes préférées — des classiques séfarades aux douceurs ashkénazes, en passant par les saveurs du Moyen-Orient. Chaque plat raconte une histoire, une fête, un moment partagé autour de la table.",
    he: "מדור לדור, משפחת Hannoun מאגדת את המתכונים האהובים עליה — מהקלאסיקות הספרדיות ועד המתוקים האשכנזיים, דרך טעמי המזרח התיכון. כל מנה מספרת סיפור, חג, רגע משותף סביב השולחן.",
  },
  "about.link": { fr: "Découvrir l'histoire →", he: "← גלו את הסיפור" },
  "search.placeholder": {
    fr: "Rechercher une recette, un ingrédient…",
    he: "חיפוש מתכון, מרכיב…",
  },
  "search.advanced": { fr: "Recherche avancée", he: "חיפוש מתקדם" },
  "nav.categories": { fr: "Catégories", he: "קטגוריות" },
  "nav.about": { fr: "À propos", he: "אודות" },
  "nav.myRecipes": { fr: "Mes recettes", he: "המתכונים שלי" },
  "nav.myFavorites": { fr: "Mes favoris", he: "המועדפים שלי" },
  "nav.shoppingList": { fr: "Liste de courses", he: "רשימת קניות" },
  "nav.account": { fr: "Gestion du compte", he: "ניהול החשבון" },
  "menu.title": { fr: "Menu", he: "תפריט" },
  "drawer.connectTitle": { fr: "Connectez-vous", he: "התחברו" },
  "drawer.connectBody": {
    fr: "Enregistrez vos favoris, composez votre liste de courses et retrouvez vos recettes sur tous vos appareils.",
    he: "שמרו מועדפים, בנו רשימת קניות ומצאו את המתכונים שלכם בכל המכשירים.",
  },
  "drawer.signIn": { fr: "Se connecter", he: "התחברות" },
  "drawer.signInSub": { fr: "Retrouvez vos favoris, vos courses et vos notes sur tous vos appareils", he: "מצאו את המועדפים, הקניות וההערות שלכם בכל מכשיר" },
  "fab.add": { fr: "Ajouter une recette", he: "הוספת מתכון" },
  "season.pourim": { fr: "Spécial Pourim", he: "מיוחד לפורים" },
  "footer.tagline": {
    fr: "Cuisine familiale transmise avec amour — française, séfarade, ashkénaze et du Moyen-Orient. {n} recettes à partager.",
    he: "מטבח משפחתי שעובר באהבה — צרפתי, ספרדי, אשכנזי ומהמזרח התיכון. {n} מתכונים לחלוק.",
  },
  "footer.explore": { fr: "Explorer", he: "ניווט" },
  "footer.allRecipes": { fr: "Toutes les recettes", he: "כל המתכונים" },
  "footer.site": { fr: "Le site", he: "האתר" },
  "footer.mine": { fr: "Mon espace", he: "האזור שלי" },
  "footer.daily": { fr: "Recettes du quotidien", he: "מתכונים יומיומיים" },
  "footer.privacy": { fr: "Confidentialité", he: "פרטיות" },
  "footer.legal": { fr: "Mentions légales", he: "מידע משפטי" },
  "footer.rights": {
    fr: "© 2026 Hannoun's Kitchen — Tous droits réservés",
    he: "© 2026 Hannoun's Kitchen — כל הזכויות שמורות",
  },
  "footer.createdBy": { fr: "Créé par Noam Hannoun", he: "נוצר על ידי Noam Hannoun" },
  "unit.servings": { fr: "pers.", he: "סועדים" },
  "unit.recipesCount": { fr: "recettes", he: "מתכונים" },
} satisfies Record<string, Record<Lang, string>>;

export type UIKey = keyof typeof UI;

export function t(key: UIKey, lang: Lang): string {
  return UI[key][lang];
}

export type Strings = Record<UIKey, string>;

/** Toutes les chaînes d'interface résolues pour une langue (à passer aux composants). */
export function uiStrings(lang: Lang): Strings {
  const out = {} as Strings;
  (Object.keys(UI) as UIKey[]).forEach((k) => {
    out[k] = UI[k][lang];
  });
  return out;
}

const DIFFICULTY: Record<RecipeDifficulty, Record<Lang, string>> = {
  facile: { fr: "Facile", he: "קל" },
  moyen: { fr: "Moyen", he: "בינוני" },
  difficile: { fr: "Difficile", he: "קשה" },
};

export function difficultyLabel(d: RecipeDifficulty | null, lang: Lang): string | null {
  return d ? DIFFICULTY[d][lang] : null;
}

/** Durée totale (prep+cook+rest) en minutes -> "45 min" / "1 h" / "1 h 30". */
export function formatTime(min: number | null, lang: Lang): string | null {
  if (!min || min <= 0) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  const hUnit = lang === "he" ? 'שע\'' : "h";
  const mUnit = lang === "he" ? "דק'" : "min";
  if (h === 0) return `${m} ${mUnit}`;
  if (m === 0) return `${h} ${hUnit}`;
  return lang === "he" ? `${h} ${hUnit} ${m} ${mUnit}` : `${h} ${hUnit} ${m}`;
}

/** Choisit le texte FR ou HE, avec repli sur le FR si l'hébreu est vide. */
export function pick(fr: string | null, he: string | null, lang: Lang): string {
  if (lang === "he") return (he && he.trim()) || fr || "";
  return fr || "";
}
