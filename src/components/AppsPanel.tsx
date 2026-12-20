"use client";

import { useEffect, useState } from "react";

export const TODOIST_PROJECT_KEY = "hk_todoist_project";
type Project = { id: string; name: string; inbox: boolean };

type Labels = {
  todoistSub: string;
  connect: string;
  disconnect: string;
  connected: string;
  project: string;
  inbox: string;
  loading: string;
  expired: string;
  missing: string;
  error: string;
  ok: string;
  keepSub: string;
  notesSub: string;
  share: string;
  shareDone: string;
  soon: string;
};

export default function AppsPanel({
  connected,
  configured,
  flag,
  labels: L,
}: {
  connected: boolean;
  configured: boolean;
  flag: string | null;
  labels: Labels;
}) {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [projectId, setProjectId] = useState("");
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!connected) return;
    try {
      setProjectId(localStorage.getItem(TODOIST_PROJECT_KEY) ?? "");
    } catch {}
    fetch("/api/todoist/projects")
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setProjects(j.projects);
        else if (j.error === "auth") setExpired(true);
        else setProjects([]);
      })
      .catch(() => setProjects([]));
  }, [connected]);

  const pick = (id: string) => {
    setProjectId(id);
    try {
      localStorage.setItem(TODOIST_PROJECT_KEY, id);
    } catch {}
  };

  return (
    <>
      {flag === "ok" && <p className="app-flash ok">✓ {L.ok}</p>}
      {flag === "error" && <p className="app-flash err">{L.error}</p>}
      {flag === "missing" && <p className="app-flash err">{L.missing}</p>}

      <div className="acct-row app-row">
        <span className="xico todo app-ico" />
        <span className="rinfo">
          <b>Todoist {connected && !expired && <em className="app-on">· {L.connected}</em>}</b>
          <small>{L.todoistSub}</small>
          {connected && !expired && (
            <label className="app-proj">
              <span>{L.project}</span>
              <select value={projectId} onChange={(e) => pick(e.target.value)} disabled={!projects}>
                <option value="">{projects ? L.inbox : L.loading}</option>
                {(projects ?? []).filter((p) => !p.inbox).map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
          )}
          {expired && <small className="app-warn">{L.expired}</small>}
        </span>
        {connected && !expired ? (
          <form action="/api/todoist/disconnect" method="post">
            <button type="submit" className="pbtn">{L.disconnect}</button>
          </form>
        ) : (
          <a className="pbtn primary" href="/api/todoist/connect" aria-disabled={!configured}>{L.connect}</a>
        )}
      </div>

      <div className="acct-row app-row">
        <span className="xico keep app-ico" />
        <span className="rinfo">
          <b>Google Keep</b>
          <small>{L.keepSub}</small>
        </span>
        <span className="app-tag">{L.share}</span>
      </div>

      <div className="acct-row app-row">
        <span className="xico notes app-ico" />
        <span className="rinfo">
          <b>Notes Apple</b>
          <small>{L.notesSub}</small>
        </span>
        <span className="app-tag">{L.share}</span>
      </div>
    </>
  );
}
