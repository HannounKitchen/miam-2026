import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Retour du lien magique / de Google : échange le code contre une session, puis redirige. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const raw = searchParams.get("next") ?? "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/"; // pas de redirection vers un autre site
  if (code) {
    const sb = await createClient();
    const { data, error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) {
      const res = NextResponse.redirect(`${origin}${next}`);
      const l = data.user?.user_metadata?.hk_lang;
      if (l === "fr" || l === "he") res.cookies.set("hk_lang", l, { path: "/", maxAge: 31536000, sameSite: "lax" });
      return res;
    }
  }
  return NextResponse.redirect(`${origin}/connexion?erreur=1`);
}
