import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Garde la session de connexion à jour (rafraîchit le jeton avant qu'il expire).
 *  Les visiteurs sans cookie de connexion ne déclenchent AUCUN appel : pages publiques et SEO inchangés. */
export async function proxy(request: NextRequest) {
  // Anciennes adresses WordPress : /Recettes/<nom>/ (R majuscule, barre finale) → /recettes/<nom>
  // Les noms de recettes ont été conservés, donc la correspondance est directe (redirection permanente = SEO préservé).
  const { pathname, search } = request.nextUrl;
  if (/^\/Recettes(\/|$)/.test(pathname)) {
    const rest = pathname.replace(/^\/Recettes\/?/, "").replace(/\/+$/, "");
    const url = request.nextUrl.clone();
    url.pathname = rest ? `/recettes/${rest}` : "/recherche";
    url.search = rest ? "" : search;
    return NextResponse.redirect(url, 308);
  }

  const hasAuthCookie = request.cookies.getAll().some((c) => /^sb-.*-auth-token/.test(c.name));
  if (!hasAuthCookie) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  try {
    await supabase.auth.getClaims(); // rafraîchit le jeton si besoin ; vérification locale sinon
  } catch {
    // Réseau indisponible : on laisse passer, la page se rendra en mode visiteur.
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|webp|svg|ico|webmanifest|txt|xml)$).*)"],
};
