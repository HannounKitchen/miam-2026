import { NextResponse, type NextRequest } from "next/server";
import { TODOIST_STATE, todoistConfigured } from "@/lib/todoist";

// Étape 1 : envoie l'utilisateur autoriser l'accès sur todoist.com
export async function GET(req: NextRequest) {
  if (!todoistConfigured()) {
    return NextResponse.redirect(new URL("/gestion-compte?todoist=missing#apps", req.url));
  }
  const state = crypto.randomUUID();
  const url = new URL("https://todoist.com/oauth/authorize");
  url.searchParams.set("client_id", process.env.TODOIST_CLIENT_ID!);
  url.searchParams.set("scope", "data:read_write");
  url.searchParams.set("state", state);
  const res = NextResponse.redirect(url);
  res.cookies.set(TODOIST_STATE, state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/" });
  return res;
}
