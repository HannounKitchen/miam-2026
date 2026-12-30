import { NextResponse, type NextRequest } from "next/server";
import { anon, newToken } from "@/lib/mcp";

const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Échange le code d'autorisation (puis le jeton de renouvellement) contre un nouveau jeton d'accès. */
export async function POST(req: NextRequest) {
  const form = new URLSearchParams(await req.text());
  const get = (k: string) => form.get(k) ?? "";
  const access = newToken();
  const refresh = newToken();
  const type = get("grant_type");

  let r;
  if (type === "authorization_code")
    r = await anon().rpc("mcp_exchange_code", { code: get("code"), verifier: get("code_verifier"), redirect_uri: get("redirect_uri"), access, refresh });
  else if (type === "refresh_token") r = await anon().rpc("mcp_refresh", { old_refresh: get("refresh_token"), access, refresh });
  else return reply({ error: "unsupported_grant_type" }, 400);

  if (r.error) return reply({ error: "server_error" }, 500);
  if (r.data !== true) return reply({ error: "invalid_grant" }, 400);
  return reply({ access_token: access, token_type: "Bearer", expires_in: 3600, refresh_token: refresh });
}
