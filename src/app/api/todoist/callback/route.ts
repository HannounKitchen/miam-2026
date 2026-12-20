import { NextResponse, type NextRequest } from "next/server";
import { TODOIST_COOKIE, TODOIST_STATE, todoistConfigured } from "@/lib/todoist";

// Étape 2 : Todoist nous renvoie ici avec un code, que l'on échange contre le jeton.
export async function GET(req: NextRequest) {
  const back = (q: string) => NextResponse.redirect(new URL(`/gestion-compte?todoist=${q}#apps`, req.url));
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expected = req.cookies.get(TODOIST_STATE)?.value;
  if (!todoistConfigured() || !code || !state || state !== expected) return back("error");

  try {
    const r = await fetch("https://todoist.com/oauth/access_token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.TODOIST_CLIENT_ID,
        client_secret: process.env.TODOIST_CLIENT_SECRET,
        code,
      }),
    });
    const j = (await r.json()) as { access_token?: string };
    if (!r.ok || !j.access_token) return back("error");
    const res = back("ok");
    res.cookies.set(TODOIST_COOKIE, j.access_token, {
      httpOnly: true, secure: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 365, path: "/",
    });
    res.cookies.delete(TODOIST_STATE);
    return res;
  } catch {
    return back("error");
  }
}
