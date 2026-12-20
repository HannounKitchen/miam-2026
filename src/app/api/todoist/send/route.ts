import { NextResponse, type NextRequest } from "next/server";
import { TODOIST_API, todoistToken } from "@/lib/todoist";

// Crée une tâche Todoist par article, dans le projet choisi (Boîte de réception par défaut).
export async function POST(req: NextRequest) {
  const token = await todoistToken();
  if (!token) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
  let body: { items?: unknown; projectId?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad" }, { status: 400 });
  }
  const items = (Array.isArray(body.items) ? body.items : [])
    .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
    .map((x) => x.trim().slice(0, 300))
    .slice(0, 100);
  const projectId = typeof body.projectId === "string" && body.projectId ? body.projectId : undefined;
  if (!items.length) return NextResponse.json({ ok: false, error: "empty" }, { status: 400 });

  let done = 0;
  for (let i = 0; i < items.length; i += 8) {
    const batch = items.slice(i, i + 8);
    const res = await Promise.all(
      batch.map((content) =>
        fetch(`${TODOIST_API}/tasks`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ content, ...(projectId ? { project_id: projectId } : {}) }),
        }).then((r) => r.status).catch(() => 0),
      ),
    );
    if (res.some((s) => s === 401 || s === 403)) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
    done += res.filter((s) => s >= 200 && s < 300).length;
  }
  return NextResponse.json({ ok: done > 0, sent: done, total: items.length });
}
