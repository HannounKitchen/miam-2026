"use client";

const KEY = "hk_todoist_project";

/** Envoie une tâche Todoist par article, dans le projet choisi dans « Gestion du compte ». */
export async function sendToTodoist(items: string[]): Promise<"ok" | "auth" | "error"> {
  let projectId = "";
  try {
    projectId = localStorage.getItem(KEY) ?? "";
  } catch {}
  try {
    const r = await fetch("/api/todoist/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, projectId }),
    });
    if (r.status === 401) return "auth";
    const j = await r.json();
    return j.ok ? "ok" : "error";
  } catch {
    return "error";
  }
}
