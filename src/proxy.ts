import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isPublicPath, langPath, stripHe } from "@/lib/langPath";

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

  // Adresses hébraïques : /he/… affiche la page correspondante en hébreu.
  const he = /^\/he(\/|$)/.test(pathname);
  if (he && !isPublicPath(stripHe(pathname))) {
    const url = request.nextUrl.clone();
    url.pathname = stripHe(pathname);
    return NextResponse.redirect(url, 307);
  }
  // Visiteur ayant choisi l'hébreu sur une adresse française d'une page publique → son adresse /he/.
  // (Google n'a pas de cookie : il voit chaque adresse dans sa langue. Les aperçus de l'éditeur ne bougent pas.)
  const params = request.nextUrl.searchParams;
  if (!he && request.method === "GET" && request.cookies.get("hk_lang")?.value === "he" && isPublicPath(pathname) && !params.has("preview") && !params.has("lang")) {
    const url = request.nextUrl.clone();
    url.pathname = langPath(pathname, "he");
    return NextResponse.redirect(url, 307);
  }

  if (he) request.cookies.set("hk_lang", "he");
  const forward = () => {
    const headers = new Headers(request.headers);
    headers.delete("x-hk-lang");
    if (!he) return NextResponse.next({ request: { headers } });
    headers.set("x-hk-lang", "he");
    const url = request.nextUrl.clone();
    url.pathname = stripHe(pathname);
    return NextResponse.rewrite(url, { request: { headers } });
  };
  // arrivée directe sur une adresse /he/ : on retient l'hébreu pour la suite de la visite
  const remember = (res: NextResponse) => {
    if (he) res.cookies.set("hk_lang", "he", { path: "/", maxAge: 31536000, sameSite: "lax" });
    return res;
  };

  const hasAuthCookie = request.cookies.getAll().some((c) => /^sb-.*-auth-token/.test(c.name));
  if (!hasAuthCookie) return remember(forward());

  let response = forward();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = forward();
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
  return remember(response);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|webp|svg|ico|webmanifest|txt|xml)$).*)"],
};
