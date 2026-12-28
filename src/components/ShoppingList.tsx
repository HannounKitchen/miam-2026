"use client";

import Link from "@/components/Link";
import { useMemo, useState } from "react";
import { AISLE_LABEL, AISLE_ORDER } from "@/lib/aisles";
import { sendToTodoist } from "@/lib/todoistClient";
import ShoppingMembers, { membersLabel } from "@/components/ShoppingMembers";
import Dictation from "@/components/Dictation";
import { dictatedAisle, splitDictation } from "@/lib/dictation";
import { extractProducts, isSentence } from "@/lib/phrase";
import { addShopItems, clearChecked, parseManual, shopLabel, toggleShopItem, useShopping } from "@/lib/shopping";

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
  const { items, ready, loggedIn, sharing, members } = useShopping();
  const [membersOpen, setMembersOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState("");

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
      .flatMap((g) => [g.title, ...g.items.map((it) => `• ${shopLabel(it, lang)}`)])
      .join("\n");

  const copy = async () => {
    try {
      if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ text: text() });
        return;
      }
      await navigator.clipboard.writeText(text());
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2600);
  };

  // même découpage que la dictée : sert aussi quand on dicte avec le micro du clavier
  const addParts = (parts: string[]) =>
    addShopItems(
      parts.map((n) => {
        const p = parseManual(n);
        return { ...p, aisle: dictatedAisle(p.name, p.unit) };
      }),
    );
  const addManual = () => {
    // une phrase (micro du clavier) : on ne garde que les produits ; une liste tapée est gardée telle quelle
    const said = isSentence(draft) ? extractProducts(draft) : null;
    const parts = said?.items.length ? [...said.items, ...said.unknown] : splitDictation(draft);
    if (!parts.length) return;
    setDraft("");
    addParts(parts);
  };

  const [todoMsg, setTodoMsg] = useState("");
  const openTodoist = async () => {
    const lines = items.filter((it) => !it.checked).map((it) => shopLabel(it, lang));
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
      <form className="sl-add" onSubmit={(e) => { e.preventDefault(); addManual(); }}>
        <input type="text" placeholder={labels.add} aria-label={labels.add} autoComplete="off" enterKeyHint="enter" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit" className="sl-add-go" aria-label={labels.add} disabled={!draft.trim()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </form>

      <Dictation lang={lang} onAdd={addParts} />

      <div className="sl-top">
        <button className="pbtn" onClick={openTodoist}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M8 12l3 3 5-6" />
          </svg>
          {labels.todo}
        </button>
        <button className="pbtn icon" onClick={() => clearChecked()} aria-label={labels.clear} title={labels.clear}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4h8v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
          </svg>
        </button>
        <button className="pbtn primary push" onClick={copy}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12M8 7l4-4 4 4" />
            <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
          </svg>
          {lang === "fr" ? "Exporter" : labels.copy}
        </button>
      </div>
      {ready && loggedIn && sharing && (
        <button type="button" className="sl-members" onClick={() => setMembersOpen(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="8" r="3.2" />
            <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
            <path d="M17 5.2a3 3 0 0 1 0 5.6M18 14.8c1.9.6 3 2.3 3 5.2" />
          </svg>
          {membersLabel(members.filter((m) => m.kind === "member"), lang)}
          {members.filter((m) => m.kind === "member").length > 1 && <span className="n">{members.filter((m) => m.kind === "member").length}</span>}
        </button>
      )}
      {membersOpen && <ShoppingMembers lang={lang} members={members} onClose={() => setMembersOpen(false)} />}
      {copied && <p className="sl-copied">✓ {labels.copied}</p>}
      {todoMsg && <p className="sl-copied">{todoMsg}</p>}

      {ready && !loggedIn && (
        <p className="fc-login">
          {labels.loginHint} <Link href="/connexion?next=/liste-courses">{labels.loginCta}</Link>
        </p>
      )}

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
                  {shopLabel(it, lang)}
                  {it.from && <span className="tag">{it.from}</span>}
                </span>
              </button>
            ))}
            {g.items.length === 0 && <div className="sl-none">—</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
