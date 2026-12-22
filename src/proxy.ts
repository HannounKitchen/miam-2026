import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Autres anciennes adresses WordPress (catégories, badges, auteurs) et la recette au nom mal encodé. */
const OLD_COURSES: Record<string, string> = {
  entrees: "entrees",
  patisserie: "pains-patisseries",
  pains: "pains-patisseries",
  "plat-principal": "plats",
  sauces: "sauces",
};
const OLD_BADGES: Record<string, string> = { pourim: "/categories/pourim", "plat-du-quotidien": "/categories/quotidien" };

function oldAddress(path: string): string | null {
  const [root, ...rest] = path.split("/").filter(Boolean);
  const last = rest[rest.length - 1] ?? "";
  if (root === "Type-de-plat") return OLD_COURSES[last] ? `/categories/${OLD_COURSES[last]}` : "/categories";
  if (root === "Origine") return last ? `/categories/${last}` : "/categories";
  if (root === "Cuisson") return "/categories";
  if (root === "recipe-badge") return OLD_BADGES[last] ?? "/";
  if (root === "author") return "/a-propos";
  if (/^\/recettes\/.+-feuillete-a-la-viande$/i.test(path)) return "/recettes/feuillete-a-la-viande";
  return null;
}

/** Garde la session de connexion à jour (rafraîchit le jeton avant qu'il expire).
 *  Les visiteurs sans cookie de connexion ne déclenchent AUCUN appel : pages publiques et SEO inchangés. */
export async function proxy(request: NextRequest) {
  // Anciennes adresses WordPress : /Recettes/<nom>/ (R majuscule, barre finale) → /recettes/<nom>
  // Les noms de recettes ont été conservés, donc la correspondance est directe (redirection permanente = SEO préservé).
  const { pathname, search } = request.nextUrl;
  const old = oldAddress(pathname);
  if (old) {
    const url = request.nextUrl.clone();
    url.pathname = old;
    url.search = "";
    return NextResponse.redirect(url, 308);
  }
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
