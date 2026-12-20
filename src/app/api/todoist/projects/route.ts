import { NextResponse } from "next/server";
import { TODOIST_API, todoistToken } from "@/lib/todoist";

// Liste des projets Todoist de l'utilisateur
export async function GET() {
  const token = await todoistToken();
  if (!token) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
  try {
    const r = await fetch(`${TODOIST_API}/projects?limit=200`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (r.status === 401 || r.status === 403) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
    if (!r.ok) return NextResponse.json({ ok: false, error: "api" }, { status: 502 });
    const j = await r.json();
    const list = (Array.isArray(j) ? j : j.results ?? []) as { id: string; name: string; inbox_project?: boolean; is_inbox_project?: boolean }[];
    return NextResponse.json({
      ok: true,
      projects: list.map((p) => ({ id: String(p.id), name: p.name, inbox: !!(p.inbox_project ?? p.is_inbox_project) })),
    });
  } catch {
    return NextResponse.json({ ok: false, error: "api" }, { status: 502 });
  }
}
