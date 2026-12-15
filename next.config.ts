import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Rendu dynamique standard : les pages qui lisent le cookie de langue sont
  // automatiquement dynamiques. (On n'utilise pas les fonctionnalités
  // expérimentales cacheComponents / partialPrefetching, sources d'instabilité.)
  images: {
    remotePatterns: [
      // Photos ré-hébergées sur Supabase Storage (bucket public « recipes »).
      { protocol: "https", hostname: "ygygjjmvsnusfcuwfegf.supabase.co" },
      // Fallback : quelques recettes pointent encore vers l'ancien site.
      { protocol: "https", hostname: "miam.hannoun.net" },
    ],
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
