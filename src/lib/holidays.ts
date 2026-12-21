/** Emoji par fête juive, d'après le nom français de la catégorie (repli ✦). */
const HOLIDAY_EMOJI: [string, string][] = [
  ["roch", "🍏"],
  ["hachana", "🍏"],
  ["kippour", "🕯️"],
  ["souccot", "🌿"],
  ["soukkot", "🌿"],
  ["hanouka", "🕎"],
  ["hanoukka", "🕎"],
  ["pourim", "🎭"],
  ["pessah", "🫓"],
  ["pâque", "🫓"],
  ["chavouot", "🧀"],
  ["chavou", "🧀"],
  ["tou bichvat", "🌳"],
  ["chabbat", "🕊️"],
  ["shabbat", "🕊️"],
];

export function holidayEmoji(name: string): string {
  const n = (name || "").toLowerCase();
  for (const [k, e] of HOLIDAY_EMOJI) if (n.includes(k)) return e;
  return "✦";
}

/** Fêtes juives canoniques (affichées même sans recette ; recettes taguées plus tard). */
export const CANONICAL_HOLIDAYS: {
  slug: string;
  name_fr: string;
  name_he: string;
  emoji: string;
}[] = [
  { slug: "roch-hachana", name_fr: "Roch Hachana", name_he: "ראש השנה", emoji: "🍏" },
  { slug: "yom-kippour", name_fr: "Yom Kippour", name_he: "יום כיפור", emoji: "🕯️" },
  { slug: "souccot", name_fr: "Souccot", name_he: "סוכות", emoji: "🌿" },
  { slug: "hanouka", name_fr: "Hanouka", name_he: "חנוכה", emoji: "🕎" },
  { slug: "pourim", name_fr: "Pourim", name_he: "פורים", emoji: "🎭" },
  { slug: "pessah", name_fr: "Pessah", name_he: "פסח", emoji: "🫓" },
  { slug: "chavouot", name_fr: "Chavouot", name_he: "שבועות", emoji: "🧀" },
  { slug: "chabbat", name_fr: "Chabbat", name_he: "שבת", emoji: "🕊️" },
];

export type HolidayTile = {
  slug: string;
  name_fr: string;
  name_he: string;
  emoji: string;
  count: number;
  exists: boolean; // présent en base (lien actif)
  cover: string | null; // photo de couverture
};

/** Fusionne la liste canonique avec les catégories « holiday » réelles de la base. */
export function mergeHolidays(
  dbHolidays: { slug: string; name_fr: string; name_he: string | null; id: string; cover_image?: string | null }[],
  counts: Record<string, number>,
): HolidayTile[] {
  const bySlug = new Map(dbHolidays.map((h) => [h.slug, h]));
  const byName = new Map(dbHolidays.map((h) => [h.name_fr.toLowerCase(), h]));
  return CANONICAL_HOLIDAYS.map((h) => {
    const db = bySlug.get(h.slug) || byName.get(h.name_fr.toLowerCase());
    return {
      slug: db ? db.slug : h.slug,
      name_fr: h.name_fr,
      name_he: h.name_he,
      emoji: h.emoji,
      count: db ? counts[db.id] ?? 0 : 0,
      exists: !!db,
      cover: db?.cover_image ?? null,
    };
  });
}
