import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { GOOGLE_COOKIE, googleRedirectUri } from "@/lib/googleAuth";

/** Retour de Google sur notre domaine : on échange le code, puis Supabase ouvre la session avec le jeton. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const fail = () => done(NextResponse.redirect(`${origin}/connexion?erreur=google`));
  const done = (res: NextResponse) => {
    res.cookies.set(GOOGLE_COOKIE, "", { path: "/auth/google", maxAge: 0 });
    return res;
  };

  let saved: { state?: string; nonce?: string; next?: string } = {};
  try {
    saved = JSON.parse(request.cookies.get(GOOGLE_COOKIE)?.value ?? "{}");
  } catch {}
  const code = searchParams.get("code");
  if (!code || !saved.state || searchParams.get("state") !== saved.state) return fail();

  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: googleRedirectUri,
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  }).catch(() => null);
  const tok = r?.ok ? ((await r.json()) as { id_token?: string; access_token?: string }) : null;
  if (!tok?.id_token) {
    console.error("google: échange du code refusé", r?.status);
    return fail();
  }

  const sb = await createClient();
  const { data, error } = await sb.auth.signInWithIdToken({
    provider: "google",
    token: tok.id_token,
    access_token: tok.access_token,
    nonce: saved.nonce,
  });
  if (error) {
    console.error("google: session refusée", error.message);
    return fail();
  }

  const next = saved.next?.startsWith("/") && !saved.next.startsWith("//") ? saved.next : "/";
  const res = NextResponse.redirect(`${origin}${next}`);
  const l = data.user?.user_metadata?.hk_lang;
  if (l === "fr" || l === "he") res.cookies.set("hk_lang", l, { path: "/", maxAge: 31536000, sameSite: "lax" });
  return done(res);
}
