import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Rendu dynamique standard : les pages qui lisent le cookie de langue sont
  // automatiquement dynamiques. (On n'utilise pas les fonctionnalités
  // expérimentales cacheComponents / partialPrefetching, sources d'instabilité.)
  images: {
    // Photos hébergées pour l'instant sur l'ancien site (migration Storage à venir).
    remotePatterns: [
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
