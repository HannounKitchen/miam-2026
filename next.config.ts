import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Rendu dynamique standard : les pages qui lisent le cookie de langue sont
  // automatiquement dynamiques. (On n'utilise pas les fonctionnalités
  // expérimentales cacheComponents / partialPrefetching, sources d'instabilité.)
  // Pas d'optimisation d'images côté Vercel (quota) : miniatures préparées à l'avance, voir src/lib/imageLoader.ts
  images: {
    loader: "custom",
    loaderFile: "./src/lib/imageLoader.ts",
    deviceSizes: [400, 800, 1200],
    imageSizes: [200],
  },
  async headers() {
    return [{ source: "/t/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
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
