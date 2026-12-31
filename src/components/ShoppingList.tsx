"use client";

import Link from "@/components/Link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { AISLE_LABEL, AISLE_ORDER, type Aisle } from "@/lib/aisles";
import { attachAisleDrag, type AisleDrag } from "@/lib/aisleDrag";
import { sendToTodoist } from "@/lib/todoistClient";
import ShoppingMembers, { membersLabel } from "@/components/ShoppingMembers";
import Dictation from "@/components/Dictation";
import { dictatedAisle, splitDictation } from "@/lib/dictation";
import { extractProducts, isSentence } from "@/lib/phrase";
import { addShopItems, clearChecked, parseManual, shopLabel, toggleShopItem, updateShopItem, useShopping, type ShopItem } from "@/lib/shopping";

const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

/** La ligne en cours de correction : quantité et nom, tels qu'ils sont tapés (aucune correction automatique). */
function EditRow({ item, lang, onDone }: { item: ShopItem; lang: "fr" | "he"; onDone: () => void }) {
  // valeurs à l'ouverture : on n'écrit que ce qui a été changé ici (la liste peut être partagée)
  const [orig] = useState(() => ({ name: item.name, qty: item.qty }));
  const [name, setName] = useState(orig.name);
  const [qty, setQty] = useState(orig.qty);
  const closed = useRef(false);

  const close = (keep: boolean) => {
    if (closed.current) return;
    closed.current = true;
    if (keep) {
      const n = name.trim();
      const q = qty.trim();
      updateShopItem(item.id, {
        ...(n && n !== orig.name ? { name: n.charAt(0).toUpperCase() + n.slice(1) } : {}),
        ...(q !== orig.qty ? { qty: q } : {}),
      });
    }
    onDone();
  };

  return (
    <form
      className={`sl-item sl-edit${item.checked ? " done" : ""}`}
      onSubmit={(e) => { e.preventDefault(); close(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close(true); }}
      onKeyDown={(e) => { if (e.key === "Escape") close(false); }}
    >
      <input className="q" type="text" value={qty} maxLength={50} autoComplete="off" enterKeyHint="done" placeholder={lang === "he" ? "כמות" : "Qté"} aria-label={lang === "he" ? "כמות" : "Quantité"} onChange={(e) => setQty(e.target.value)} />
      <input className="n" type="text" value={name} maxLength={200} autoComplete="off" enterKeyHint="done" autoFocus aria-label={lang === "he" ? "פריט" : "Article"} onChange={(e) => setName(e.target.value)} />
      {/* le curseur reste dans le champ : sinon la ligne se ferme avant que le « OK » soit pris en compte */}
      <button type="submit" className="ok" onMouseDown={(e) => e.preventDefault()}>{lang === "he" ? "אישור" : "OK"}</button>
    </form>
  );
}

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

  const [editing, setEditing] = useState<string | null>(null);
  const [drag, setDrag] = useState<AisleDrag | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(
    () =>
      attachAisleDrag(root.current!, {
        onChange: setDrag,
        onDrop: (id, aisle) => updateShopItem(id, { aisle: aisle as Aisle }),
      }),
    [],
  );
  const dragged = drag ? items.find((it) => it.id === drag.id) : undefined;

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
    <div className={`sl-col${drag ? " dragging" : ""}`} ref={root}>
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

      {ready && items.length > 0 && (
        <p className="sl-hint">
          {lang === "he"
            ? "הקישו על פריט כדי לתקן אותו, לחצו לחיצה ארוכה כדי להעביר אותו למדף אחר."
            : "Touchez un article pour le modifier, restez appuyé pour le glisser dans un autre rayon."}
        </p>
      )}

      {[...visible.filter((g) => g.items.length > 0), ...visible.filter((g) => g.items.length === 0)].map((g) => (
        <div className={`sl-group${drag?.over === g.key ? " over" : ""}`} data-aisle={g.key} key={g.key}>
          <h3>{g.title}</h3>
          <div className="sl-list">
            {g.items.map((it) =>
              editing === it.id ? (
                <EditRow key={it.id} item={it} lang={lang} onDone={() => setEditing((cur) => (cur === it.id ? null : cur))} />
              ) : (
                <div key={it.id} className={`sl-item${it.checked ? " done" : ""}${drag?.id === it.id ? " lifted" : ""}`} data-drag-id={it.id}>
                  <button type="button" className="sl-check" data-no-drag role="checkbox" aria-checked={it.checked} aria-label={shopLabel(it, lang)} onClick={() => toggleShopItem(it.id)}>
                    <span className="box">
                      <Check />
                    </span>
                  </button>
                  {/* flushSync : le clavier de l'iPhone ne s'ouvre que si le champ reçoit le curseur pendant le toucher */}
                  <button type="button" className="nm" onClick={() => flushSync(() => setEditing(it.id))}>
                    {shopLabel(it, lang)}
                    {it.from && <span className="tag">{it.from}</span>}
                  </button>
                </div>
              ),
            )}
            {g.items.length === 0 && <div className="sl-none">—</div>}
          </div>
        </div>
      ))}

      {drag && dragged && createPortal(
        <div className="sl-ghost" aria-hidden="true" style={{ left: drag.x, top: drag.y }}>
          {shopLabel(dragged, lang)}
        </div>,
        document.body,
      )}
    </div>
  );
}
