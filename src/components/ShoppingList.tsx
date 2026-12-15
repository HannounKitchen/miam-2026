"use client";

import { useMemo, useState } from "react";

type SLItem = { id: string; name: string; from: string; qty: string };
type SLGroup = { title: string; items: SLItem[] };

const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

export default function ShoppingList({
  groups,
  labels,
}: {
  groups: SLGroup[];
  labels: {
    clear: string;
    copy: string;
    copied: string;
    add: string;
    todo: string;
    todoProject: string;
    todoOpen: string;
  };
}) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [removed, setRemoved] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [todoOpen, setTodoOpen] = useState(false);
  const [project, setProject] = useState("");

  const visible = useMemo(
    () =>
      groups
        .map((g) => ({ ...g, items: g.items.filter((it) => !removed[it.id]) }))
        .filter((g) => g.items.length > 0),
    [groups, removed],
  );

  const text = () =>
    visible
      .flatMap((g) => [g.title, ...g.items.map((it) => `• ${it.name}${it.qty ? " " + it.qty : ""}`)])
      .join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2600);
  };

  const clearDone = () =>
    setRemoved((r) => {
      const n = { ...r };
      for (const k in done) if (done[k]) n[k] = true;
      return n;
    });

  const openTodoist = () => {
    const proj = project.trim();
    const content =
      visible.flatMap((g) => g.items.map((it) => `${it.name}${it.qty ? " " + it.qty : ""}`)).join("\n") +
      (proj ? `\n#${proj.replace(/\s+/g, "-")}` : "");
    window.open("https://todoist.com/add?content=" + encodeURIComponent(content), "_blank", "noopener");
  };

  return (
    <div className="sl-col">
      <div className="sl-top">
        <button className="pbtn primary" onClick={copy}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 16V5a2 2 0 0 1 2-2h9" />
            <rect x="8" y="7" width="12" height="14" rx="2" />
          </svg>
          {labels.copy}
        </button>
        <button className="pbtn" onClick={() => setTodoOpen((o) => !o)} aria-expanded={todoOpen}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M8 12l3 3 5-6" />
          </svg>
          {labels.todo}
        </button>
        <button className="pbtn" onClick={clearDone}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4h8v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
          </svg>
          {labels.clear}
        </button>
      </div>
      {todoOpen && (
        <div className="todo-proj">
          <input
            type="text"
            value={project}
            placeholder={labels.todoProject}
            onChange={(e) => setProject(e.target.value)}
          />
          <button type="button" onClick={openTodoist}>
            {labels.todoOpen}
          </button>
        </div>
      )}
      {copied && <p className="sl-copied">✓ {labels.copied}</p>}

      <div className="sl-add">
        <input type="text" placeholder={labels.add} autoComplete="off" />
      </div>

      {visible.map((g) => (
        <div className="sl-group" key={g.title}>
          <h3>{g.title}</h3>
          <div className="sl-list">
            {g.items.map((it) => (
              <button
                key={it.id}
                type="button"
                className={`sl-item${done[it.id] ? " done" : ""}`}
                onClick={() => setDone((d) => ({ ...d, [it.id]: !d[it.id] }))}
              >
                <span className="box">
                  <Check />
                </span>
                <span className="nm">
                  {it.name}
                  <span className="tag">{it.from}</span>
                </span>
                <span className="qty">{it.qty}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
