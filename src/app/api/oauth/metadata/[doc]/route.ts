import { NextResponse, type NextRequest } from "next/server";
import { originOf } from "@/lib/mcp";

/** Fiches d'identité lues par Claude (servies sous /.well-known/…, voir next.config.ts). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  const origin = originOf(req);
  if (doc === "resource") return NextResponse.json({ resource: `${origin}/api/mcp`, authorization_servers: [origin] });
  if (doc === "server")
    return NextResponse.json({
      issuer: origin,
      authorization_endpoint: `${origin}/oauth/authorize`,
      token_endpoint: `${origin}/api/oauth/token`,
      registration_endpoint: `${origin}/api/oauth/register`,
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
    });
  return new NextResponse(null, { status: 404 });
}
