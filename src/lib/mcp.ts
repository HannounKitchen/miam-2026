// Connecteur Claude : connexion « Autoriser » (OAuth 2.1 + PKCE) et accès à la liste de courses.
// Aucun secret à configurer : les jetons sont vérifiés par les fonctions SQL de la migration 0029.
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

/** Seules adresses de retour acceptées : celles de Claude (web, ordinateur, téléphone). */
export const REDIRECT_URIS = ["https://claude.ai/api/mcp/auth_callback", "https://claude.com/api/mcp/auth_callback"];
export const CLIENT_ID = "claude";

export const newToken = () => randomBytes(32).toString("base64url");

export function originOf(req: Request): string {
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? url.host;
  const proto = req.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return `${proto}://${host}`;
}

/** Client Supabase sans session : il ne peut appeler que les fonctions qui vérifient elles-mêmes le jeton. */
export const anon = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
