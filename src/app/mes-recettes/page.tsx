import type { Metadata } from "next";
import Link from "@/components/Link";
import { redirect } from "next/navigation";
import { getLang, formatTime, difficultyLabel } from "@/lib/i18n";
import { getAccount, isAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import MyRecipes, { type MyRecipeItem } from "@/components/MyRecipes";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "המתכונים שלי — Hannoun's Kitchen" : "Mes recettes — Hannoun's Kitchen",
    robots: { index: false },
  };
}

const GRAD = ["a", "d", "c", "b", "e", "f"];

export default async function MesRecettesPage() {
  const lang = await getLang();
  const he = lang === "he";
  const account = await getAccount();
  if (!account) redirect("/connexion?next=/mes-recettes");

  const sb = await createClient();
  const { data } = await sb
    .from("recipes")
    .select("id,slug,title_fr,title_he,status,cover_image,prep_time_min,cook_time_min,rest_time_min,difficulty,view_count,created_at")
    .eq("author_id", account.id)
    .order("created_at", { ascending: false });

  const items: MyRecipeItem[] = (data ?? []).map((r, i) => {
    const total = (r.prep_time_min ?? 0) + (r.cook_time_min ?? 0) + (r.rest_time_min ?? 0);
    const status = (r.status as MyRecipeItem["status"]) ?? "draft";
    const href =
      status !== "published" ? `/modifier/${r.id}` : isAdmin(account) ? `/admin/modifier/${r.id}` : `/recettes/${r.slug}`;
    return {
      slug: r.slug as string,
      href,
      title: he && r.title_he ? (r.title_he as string) : (r.title_fr as string),
      meta: [formatTime(total > 0 ? total : null, lang), difficultyLabel(r.difficulty, lang)].filter(Boolean).join(" · "),
      status,
      cover: (r.cover_image as string | null) ?? null,
      views: status === "published" ? ((r.view_count as number) ?? 0) : null,
      grad: GRAD[i % GRAD.length],
    };
  });

  const nPub = items.filter((i) => i.status === "published").length;
  const nOther = items.length - nPub;

  return (
    <div className="wrap">
      <div className="perso-head">
        <div>
          <span className="kicker">{he ? "האזור שלי" : "Mon espace"}</span>
          <h1 className="serif">{he ? "המתכונים שלי" : "Mes recettes"}</h1>
          <div className="sub">
            {he
              ? `${items.length} מתכונים — ${nPub} באתר, ${nOther} פרטיים / בהמתנה`
              : `${items.length} recette${items.length > 1 ? "s" : ""} — ${nPub} sur le site, ${nOther} privée${nOther > 1 ? "s" : ""} / en attente`}
          </div>
        </div>
        <div className="perso-actions">
          <Link className="pbtn primary" href="/ajouter">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            {he ? "הוספת מתכון" : "Ajouter une recette"}
          </Link>
        </div>
      </div>

      <MyRecipes
        items={items}
        labels={{
          all: he ? "הכול" : "Toutes",
          published: he ? "באתר" : "Sur le site",
          drafts: he ? "פרטיים ובהמתנה" : "Privées & en attente",
          search: he ? "סינון המתכונים שלי…" : "Filtrer mes recettes…",
          empty: he ? "עדיין אין מתכונים — הוסיפו את הראשון!" : "Aucune recette pour l'instant — ajoutez la première !",
          pub: he ? "באתר" : "Sur le site",
          draft: he ? "טיוטה" : "Brouillon",
          priv: he ? "פרטי" : "Privée",
          pending: he ? "ממתין לאישור" : "En modération",
        }}
      />
    </div>
  );
}
