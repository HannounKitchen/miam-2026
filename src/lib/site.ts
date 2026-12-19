/** Adresse publique du site. Quand le domaine définitif sera branché (ex. miam.hannoun.net),
 *  il suffit de changer NEXT_PUBLIC_SITE_URL sur Vercel : sitemap, canonical et partages suivent. */
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://miam-2026.vercel.app").replace(/\/$/, "");
