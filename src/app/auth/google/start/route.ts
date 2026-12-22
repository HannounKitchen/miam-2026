import { createHash, randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { GOOGLE_COOKIE, googleDirect, googleRedirectUri } from "@/lib/googleAuth";

/** Départ vers l'écran de choix du compte Google. */
export async function GET(request: NextRequest) {
  const { searchParams, origin, host } = new URL(request.url);
  if (!googleDirect(request.headers.get("host") ?? host)) return NextResponse.redirect(`${origin}/connexion?erreur=google`);

  const raw = searchParams.get("next") ?? "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  const state = randomUUID(); // protège contre un retour forgé
  const nonce = randomUUID(); // lie le jeton Google à ce navigateur (Google reçoit son empreinte)

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: googleRedirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce: createHash("sha256").update(nonce).digest("hex"),
    prompt: "select_account",
  }).toString();

  const res = NextResponse.redirect(url);
  res.cookies.set(GOOGLE_COOKIE, JSON.stringify({ state, nonce, next }), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/auth/google",
    maxAge: 600,
  });
  return res;
}
