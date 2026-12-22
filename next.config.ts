import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Rendu dynamique standard : les pages qui lisent le cookie de langue sont
  // automatiquement dynamiques. (On n'utilise pas les fonctionnalités
  // expérimentales cacheComponents / partialPrefetching, sources d'instabilité.)
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [65, 75],
    // Versions réduites conservées 1 an (défaut : 4 h → recalculées sans cesse, quota Vercel).
    // Sans risque : chaque photo envoyée a une adresse unique.
    minimumCacheTTL: 31536000,
    remotePatterns: [
      // Photos ré-hébergées sur Supabase Storage (bucket public « recipes »).
      { protocol: "https", hostname: "ygygjjmvsnusfcuwfegf.supabase.co" },
      // Fallback : quelques recettes pointent encore vers l'ancien site.
      { protocol: "https", hostname: "miam.hannoun.net" },
    ],
  },
  // Anciennes pages WordPress → équivalents du nouveau site (redirections permanentes, SEO préservé).
  async redirects() {
    return [
      // L'ancienne adresse du site en préparation renvoie vers le nom de domaine définitif.
      {
        source: "/:path((?!api/).*)",
        has: [{ type: "host" as const, value: "miam-2026.vercel.app" }],
        destination: "https://www.hannounskitchen.com/:path",
        permanent: true,
      },
      { source: "/accueil", destination: "/", permanent: true },
      { source: "/recherche-recette", destination: "/recherche", permanent: true },
      { source: "/newsletter", destination: "/", permanent: true },
      { source: "/recette-tableau-de-bord", destination: "/", permanent: true },
      { source: "/plats-de-la-recette", destination: "/categories", permanent: true },
      { source: "/cuisines-de-la-recette", destination: "/categories", permanent: true },
      { source: "/thematiques-de-recette", destination: "/categories", permanent: true },
      { source: "/modes-de-cuisson-de-la-recette", destination: "/categories", permanent: true },
      { source: "/mots-cles-de-la-recette", destination: "/recherche", permanent: true },
      { source: "/badges-de-recettes", destination: "/categories", permanent: true },
      { source: "/recipe-dietary", destination: "/categories", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
