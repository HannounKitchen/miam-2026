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
