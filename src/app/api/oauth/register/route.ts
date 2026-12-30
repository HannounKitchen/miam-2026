import { NextResponse, type NextRequest } from "next/server";
import { CLIENT_ID, REDIRECT_URIS } from "@/lib/mcp";

/** Claude « s'inscrit » avant la première connexion. Rien n'est enregistré : seul Claude est accepté. */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { redirect_uris?: unknown } | null;
  const uris = Array.isArray(body?.redirect_uris) ? body.redirect_uris : [];
  if (!uris.length || !uris.every((u) => typeof u === "string" && REDIRECT_URIS.includes(u)))
    return NextResponse.json({ error: "invalid_redirect_uri" }, { status: 400 });
  return NextResponse.json(
    { client_id: CLIENT_ID, redirect_uris: uris, grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none" },
    { status: 201 },
  );
}
