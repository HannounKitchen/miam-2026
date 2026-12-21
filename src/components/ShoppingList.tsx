"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AISLE_LABEL, AISLE_ORDER, aisleOf } from "@/lib/aisles";
import { sendToTodoist } from "@/lib/todoistClient";
import { addShopItems, clearChecked, toggleShopItem, useShopping } from "@/lib/shopping";

const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

export default function ShoppingList({
  lang,
  todoist,
  labels,
}: {
  lang: "fr" | "he";
  todoist: boolean;
  labels: { clear: string; copy: string; copied: string; add: string; todo: string; empty: string; loginHint: string; loginCta: string; todoSent: string; todoFail: string };
}) {
  const { items, ready, loggedIn } = useShopping();
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const visible = useMemo(
    () =>
      AISLE_ORDER.map((a) => ({
        key: a,
        title: AISLE_LABEL[a][lang],
        items: items.filter((it) => it.aisle === a),
      })),
    [items, lang],
  );

  const text = () =>
    visible
      .filter((g) => g.items.length > 0)
      .flatMap((g) => [g.title, ...g.items.map((it) => `• ${it.name}${it.qty ? " " + it.qty : ""}`)])
      .join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2600);
  };

  const addManual = () => {
    const n = draft.trim();
    if (!n) return;
    setDraft("");
    addShopItems([{ name: n, quantity: "", unit: "", aisle: aisleOf(n) }]);
  };

  // Ajout rapide sous le dernier article d'un rayon : Entrée / retour à la ligne ajoute et laisse un champ vide prêt
  const addInAisle = (aisle: (typeof AISLE_ORDER)[number]) => {
    const n = (drafts[aisle] ?? "").trim();
    if (!n) return;
    setDrafts((d) => ({ ...d, [aisle]: "" }));
    addShopItems([{ name: n, quantity: "", unit: "", aisle }]);
  };

  const [todoMsg, setTodoMsg] = useState("");
  const openTodoist = async () => {
    const lines = items.filter((it) => !it.checked).map((it) => `${it.name}${it.qty ? " " + it.qty : ""}`);
    if (!todoist) {
      // pas encore connecté : ouverture simple de Todoist avec la liste en une seule tâche
      window.open("https://todoist.com/add?content=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
      return;
    }
    const r = await sendToTodoist(lines);
    setTodoMsg(r === "ok" ? labels.todoSent : labels.todoFail);
    setTimeout(() => setTodoMsg(""), 3200);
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
        <button className="pbtn" onClick={openTodoist}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M8 12l3 3 5-6" />
          </svg>
          {labels.todo}
        </button>
        <button className="pbtn" onClick={() => clearChecked()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4h8v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
          </svg>
          {labels.clear}
        </button>
      </div>
      {copied && <p className="sl-copied">✓ {labels.copied}</p>}
      {todoMsg && <p className="sl-copied">{todoMsg}</p>}

      {ready && !loggedIn && (
        <p className="fc-login">
          {labels.loginHint} <Link href="/connexion?next=/liste-courses">{labels.loginCta}</Link>
        </p>
      )}

      <form className="sl-add" onSubmit={(e) => { e.preventDefault(); addManual(); }}>
        <input type="text" placeholder={labels.add} autoComplete="off" enterKeyHint="done" value={draft} onChange={(e) => setDraft(e.target.value)} />
      </form>

      {ready && items.length === 0 && <p className="fc-empty">{labels.empty}</p>}

      {[...visible.filter((g) => g.items.length > 0), ...visible.filter((g) => g.items.length === 0)].map((g) => (
        <div className="sl-group" key={g.key}>
          <h3>{g.title}</h3>
          <div className="sl-list">
            {g.items.map((it) => (
              <button
                key={it.id}
                type="button"
                className={`sl-item${it.checked ? " done" : ""}`}
                onClick={() => toggleShopItem(it.id)}
              >
                <span className="box">
                  <Check />
                </span>
                <span className="nm">
                  {it.name}
                  {it.from && <span className="tag">{it.from}</span>}
                </span>
                <span className="qty">{it.qty}</span>
              </button>
            ))}
            <form
              className="sl-quick"
              onSubmit={(e) => {
                e.preventDefault();
                addInAisle(g.key);
              }}
            >
              <span className="plus" aria-hidden="true">+</span>
              <input
                type="text"
                placeholder={labels.add}
                autoComplete="off"
                autoCapitalize="none"
                enterKeyHint="next"
                value={drafts[g.key] ?? ""}
                onChange={(e) => setDrafts((d) => ({ ...d, [g.key]: e.target.value }))}
              />
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}
