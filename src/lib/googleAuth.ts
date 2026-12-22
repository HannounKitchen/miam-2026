import { SITE } from "@/lib/site";

/** Connexion Google « directe » : Google renvoie vers notre domaine (et non vers Supabase), l'écran Google
 *  affiche donc le nom du site. Active seulement si les deux variables sont renseignées dans Vercel ;
 *  sinon le site garde la connexion Google passant par Supabase. */
export const googleRedirectUri = `${SITE}/auth/google/callback`;

export function googleDirect(host: string | null): boolean {
  return !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET && host === new URL(SITE).host;
}

export const GOOGLE_COOKIE = "hk_goog";
