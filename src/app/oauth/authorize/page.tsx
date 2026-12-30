import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getLang } from "@/lib/i18n";
import { getAccount, isAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CLIENT_ID, REDIRECT_URIS, newToken } from "@/lib/mcp";

export const metadata: Metadata = { title: "Autoriser Claude — Hannoun's Kitchen", robots: { index: false } };

type Params = { client_id?: string; redirect_uri?: string; response_type?: string; code_challenge?: string; code_challenge_method?: string; state?: string };

const valid = (p: Params) =>
  p.client_id === CLIENT_ID && p.response_type === "code" && p.code_challenge_method === "S256" &&
  /^[A-Za-z0-9_-]{43}$/.test(p.code_challenge ?? "") && REDIRECT_URIS.includes(p.redirect_uri ?? "");

/** « Claude veut accéder à votre liste de courses » : rien n'est donné sans ce clic. */
export default async function AuthorizePage({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const lang = await getLang();
  const he = lang === "he";
  const account = await getAccount();
  if (!account) redirect(`/connexion?next=${encodeURIComponent("/oauth/authorize?" + new URLSearchParams(p as Record<string, string>))}`);

  async function answer(form: FormData) {
    "use server";
    if (!valid(p)) return;
    const back = new URL(p.redirect_uri!);
    if (p.state) back.searchParams.set("state", p.state);
    if (form.get("ok") !== "1") back.searchParams.set("error", "access_denied");
    else {
      const code = newToken();
      const sb = await createClient();
      const r = await sb.rpc("mcp_create_code", { code, challenge: p.code_challenge, redirect_uri: p.redirect_uri });
      if (r.data === true) back.searchParams.set("code", code);
      else back.searchParams.set("error", r.error ? "server_error" : "access_denied");
    }
    redirect(back.toString());
  }

  const problem = !valid(p)
    ? he ? "קישור החיבור אינו תקין. התחילו שוב מתוך Claude." : "Ce lien de connexion n'est pas valide. Recommencez depuis Claude."
    : !isAdmin(account)
      ? he ? "החיבור ל-Claude שמור כרגע למנהלי האתר." : "La connexion à Claude est réservée pour l'instant aux administrateurs du site."
      : null;

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{he ? "חיבור" : "Connexion"}</span>
        <h1 className="serif">{he ? "לאשר את Claude?" : "Autoriser Claude ?"}</h1>
        <p className="pagehead-sub">
          {problem ??
            (he
              ? `Claude (claude.ai) יוכל לראות את רשימת הקניות של ${account.email ?? account.name ?? "החשבון"} ולהוסיף לה פריטים. הוא לא יוכל למחוק או לשנות שום דבר אחר. אפשר לנתק בכל עת בניהול החשבון.`
              : `Claude (claude.ai) pourra voir la liste de courses de ${account.email ?? account.name ?? "votre compte"} et y ajouter des articles. Il ne pourra rien supprimer ni toucher à autre chose. Vous pouvez couper l'accès à tout moment dans « Gestion du compte ».`)}
        </p>
      </header>
      {!problem && (
        <form action={answer} style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 48 }}>
          <button className="pbtn" name="ok" value="0">{he ? "ביטול" : "Refuser"}</button>
          <button className="pbtn primary" name="ok" value="1">{he ? "אישור" : "Autoriser"}</button>
        </form>
      )}
    </div>
  );
}
