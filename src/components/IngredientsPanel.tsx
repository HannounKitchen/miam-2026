"use client";

import Link from "@/components/Link";
import { useState } from "react";
import { aisleOf, cleanIngredientName } from "@/lib/aisles";
import { addShopItems } from "@/lib/shopping";
import { sendToTodoist } from "@/lib/todoistClient";
import { heName, heQty, heUnit, qtyUnit } from "@/lib/heUnits";
import { frName } from "@/lib/frNames";

export type PanelItem = { qty: string; unit: string; name: string; note: string };
export type PanelSection = { name: string; items: PanelItem[] };

type Labels = {
  title: string;
  portions: string;
  addToList: string;
  added: string;
  exportTo: string;
  copied: string;
  viewList: string;
  todoSent: string;
  todoFail: string;
};

/** Un nombre simple : « 300 », « 1,5 », « 1/2 ». Renvoie null sinon. */
function parseSimple(raw: string): number | null {
  const frac = raw.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const n = raw.match(/^\d+(?:[.,]\d+)?$/);
  return n ? Number(raw.replace(",", ".")) : null;
}

/** Met à l'échelle une quantité : « 300 », « 1/2 », « 1,5 », et les plages « 2 à 3 » / « 2-3 » (les deux bouts).
 *  Laisse le texte tel quel si ce n'est pas un nombre (« Un peu », « quelques »). */
function scaleQty(qty: string, factor: number): string {
  const raw = qty.trim();
  if (!raw || factor === 1) return raw;
  // plage : « 2 à 3 », « 2-3 », « 1/2 à 1 »
  const range = raw.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)\s*(à|-|–)\s*(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)(.*)$/);
  if (range) {
    const a = parseSimple(range[1]);
    const b = parseSimple(range[3]);
    if (a !== null && b !== null) {
      const sep = range[2] === "à" ? " à " : range[2];
      return formatNum(a * factor) + sep + formatNum(b * factor) + range[4];
    }
  }
  const one = parseSimple(raw);
  if (one !== null) return formatNum(one * factor);
  // nombre suivi d'un reste de texte (« 2 environ »)
  const m = raw.match(/^(\d+(?:[.,]\d+)?)(.*)$/);
  if (m) return formatNum(Number(m[1].replace(",", ".")) * factor) + m[2];
  return raw; // non numérique → inchangé
}

function formatNum(n: number): string {
  const r = Math.round(n * 100) / 100;
  return (Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/\.?0+$/, "")).replace(
    ".",
    ",",
  );
}

export default function IngredientsPanel({
  sections,
  baseServings,
  labels,
  recipeId,
  recipeTitle,
  todoist = false,
  lang = "fr",
}: {
  sections: PanelSection[];
  baseServings: number | null;
  labels: Labels;
  recipeId: string;
  recipeTitle: string;
  todoist?: boolean;
  lang?: "fr" | "he";
}) {
  const [servings, setServings] = useState(baseServings ?? 0);
  // Texte en cours de saisie (null = on affiche le nombre) : permet d'effacer puis de retaper.
  const [draft, setDraft] = useState<string | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [exported, setExported] = useState(false);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");

  const factor = baseServings && baseServings > 0 ? servings / baseServings : 1;

  // Nom affiché (en hébreu : singulier/pluriel selon la quantité)
  const nameOf = (it: PanelItem) =>
    lang === "he" ? heName(it.name, scaleQty(it.qty, factor), it.unit) : frName(it.name, scaleQty(it.qty, factor), it.unit);

  // Construit la liste de courses (quantités ajustées aux portions choisies)
  const buildList = () =>
    sections
      .flatMap((sec) =>
        sec.items.map((it) => {
          const q = qtyUnit(scaleQty(it.qty, factor), it.unit, lang);
          return (q ? q + " " : "") + nameOf(it);
        }),
      )
      .join("\n");

  const flashCopied = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2600);
  };

  const copyList = async () => {
    try {
      await navigator.clipboard.writeText(buildList());
    } catch {}
    flashCopied();
  };

  const toKeep = () => {
    copyList();
    window.open("https://keep.google.com/", "_blank", "noopener");
  };
  const toNotes = () => {
    const text = buildList();
    const nav = navigator as Navigator & { share?: (d: { title: string; text: string }) => Promise<void> };
    if (nav.share) {
      nav.share({ title: labels.title, text }).catch(() => {});
    } else {
      copyList();
    }
  };
  const toTodoist = async () => {
    if (todoist) {
      const r = await sendToTodoist(buildList().split("\n"));
      setNote(r === "ok" ? labels.todoSent : labels.todoFail);
      setTimeout(() => setNote(""), 3200);
      return;
    }
    window.open(
      "https://todoist.com/add?content=" + encodeURIComponent(buildList()),
      "_blank",
      "noopener",
    );
  };

  return (
    <aside className="panel ingr">
      <h2 className="serif">{labels.title}</h2>

      {baseServings ? (
        <div className="portions">
          <span>{labels.portions}</span>
          <div className="stepper">
            <button
              type="button"
              aria-label="−"
              onClick={() => setServings((v) => Math.max(1, v - 1))}
            >
              −
            </button>
            <input
              type="text"
              inputMode="numeric"
              enterKeyHint="done"
              aria-label={labels.portions}
              value={draft ?? String(servings)}
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 3);
                setDraft(v);
                if (Number(v) > 0) setServings(Number(v));
              }}
              onBlur={() => setDraft(null)}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            />
            <button type="button" aria-label="+" onClick={() => setServings((v) => v + 1)}>
              +
            </button>
          </div>
        </div>
      ) : null}

      {sections.map((sec, si) => (
        <div key={si}>
          {sec.name && <div className="subh">{sec.name}</div>}
          <ul>
            {sec.items.map((it, ii) => {
              const key = `${si}-${ii}`;
              const qty = qtyUnit(scaleQty(it.qty, factor), it.unit, lang);
              return (
                <li key={ii}>
                  <button
                    type="button"
                    className={checked[key] ? "box on" : "box"}
                    aria-pressed={!!checked[key]}
                    aria-label={nameOf(it)}
                    onClick={() => setChecked((c) => ({ ...c, [key]: !c[key] }))}
                  />
                  <span className={checked[key] ? "ing-done" : undefined}>
                    {qty && <span className="qty">{qty} </span>}
                    {nameOf(it)}
                    {it.note && <span className="note-inline"> — {it.note}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className={exported ? "export open" : "export"}>
        <button
          type="button"
          className={exported ? "add done" : "add"}
          onClick={() => {
            if (!exported) {
              addShopItems(
                sections.flatMap((sec) =>
                  sec.items.map((it) => ({
                    name: cleanIngredientName(nameOf(it)),
                    quantity: lang === "he" ? heQty(scaleQty(it.qty, factor)) : scaleQty(it.qty, factor),
                    unit: lang === "he" ? heUnit(it.unit, scaleQty(it.qty, factor)) : it.unit,
                    aisle: aisleOf(it.name),
                    recipeId,
                    from: recipeTitle,
                  })),
                ),
              );
            }
            setExported(true);
          }}
        >
          {exported ? `✓ ${labels.added}` : `＋ ${labels.addToList}`}
        </button>
        {exported && (
          <div className="export-menu">
            <Link className="export-view" href="/liste-courses">
              {labels.viewList} →
            </Link>
            <span className="export-lbl">{labels.exportTo}</span>
            <div className="export-apps">
              <button type="button" className="xapp" onClick={toKeep}>
                <span className="xico keep" />Google Keep
              </button>
              <button type="button" className="xapp" onClick={toNotes}>
                <span className="xico notes" />Notes Apple
              </button>
              <button type="button" className="xapp" onClick={toTodoist}>
                <span className="xico todo" />Todoist
              </button>
            </div>
            {copied && <div className="export-copied">✓ {labels.copied}</div>}
            {note && <div className="export-copied">{note}</div>}
          </div>
        )}
      </div>
    </aside>
  );
}
