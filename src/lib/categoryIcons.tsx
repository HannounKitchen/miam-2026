import type { ReactNode } from "react";

/** Icônes dessinées (trait) par catégorie de plat, d'après le slug ou le nom FR. */
const S = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const ICONS: Record<string, ReactNode> = {
  // Entrées — petite assiette / mezze
  entrees: (
    <svg viewBox="0 0 24 24" {...S}>
      <ellipse cx="12" cy="13" rx="8" ry="4.2" />
      <ellipse cx="12" cy="12" rx="4.3" ry="2.1" />
      <path d="M12 6.5c1.2 0 1.2 1.2 0 1.2S10.8 6.5 12 6.5z" />
    </svg>
  ),
  // Plats — assiette + couverts
  plats: (
    <svg viewBox="0 0 24 24" {...S}>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="3.4" />
      <path d="M5 3.5v4M19 3.5v4" />
    </svg>
  ),
  // Desserts — part de gâteau
  desserts: (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M5 20h14M6.5 20l1.2-9.5 8.6 0L17.5 20" />
      <path d="M7.7 10.5 12 4l4.3 6.5" />
      <path d="M7.1 14.5h9.8" />
    </svg>
  ),
  // Pains & pâtisseries — miche / croissant
  "pains-patisseries": (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M4 14c0-3.3 3.6-6 8-6s8 2.7 8 6c0 1.2-.9 2-2 2H6c-1.1 0-2-.8-2-2z" />
      <path d="M9 9.2 8 16M12 8.6 12 16M15 9.2 16 16" />
    </svg>
  ),
  // Sauces — bouteille / pot
  sauces: (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M10 3h4v2.3c0 .6.2 1 .6 1.5C15.6 8 16 9 16 10.4V19a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-8.6c0-1.4.4-2.4 1.4-3.6.4-.5.6-.9.6-1.5z" />
      <path d="M8 12.5h8" />
    </svg>
  ),
  // Quotidien — soleil levant
  quotidien: (
    <svg viewBox="0 0 24 24" {...S}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
    </svg>
  ),
  // Boissons — verre / tasse
  boissons: (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M6 4h12l-1.2 15.1a2 2 0 0 1-2 1.9H9.2a2 2 0 0 1-2-1.9z" />
      <path d="M6.6 9h10.8" />
    </svg>
  ),
};

const ALIASES: [RegExp, string][] = [
  [/quotidien|tous les jours|everyday/i, "quotidien"],
  [/entr/i, "entrees"],
  [/plat/i, "plats"],
  [/dessert|g[aâ]teau|p[aâ]tiss/i, "desserts"],
  [/pain|boulang|viennois/i, "pains-patisseries"],
  [/sauce|condiment/i, "sauces"],
  [/boisson|cocktail|th[eé]|sirop|jus|drink/i, "boissons"],
];

const DEFAULT = (
  <svg viewBox="0 0 24 24" {...S}>
    <circle cx="12" cy="12" r="7.5" />
    <circle cx="12" cy="12" r="3.2" />
  </svg>
);

export function categoryIcon(slug: string, nameFr?: string): ReactNode {
  if (ICONS[slug]) return ICONS[slug];
  const hay = `${slug} ${nameFr ?? ""}`;
  for (const [re, key] of ALIASES) if (re.test(hay)) return ICONS[key];
  return DEFAULT;
}
