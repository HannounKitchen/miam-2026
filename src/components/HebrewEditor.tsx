"use client";

import { createPortal } from "react-dom";

import Link from "@/components/Link";
import { useEffect, useRef, useState } from "react";
import type { HeInput } from "@/app/admin/actions";
import type { IngredientSection, StepSection } from "@/lib/types";

function Field({ label, ref_, value, onChange, area }: { label: string; ref_: string; value: string; onChange: (s: string) => void; area?: boolean }) {
  return (
    <label className="he-f">
      <span className="he-ref">{label}{ref_ ? ` — ${ref_}` : ""}</span>
      {area ? (
        <textarea dir="rtl" lang="he" rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input dir="rtl" lang="he" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

/** Édition de la version hébreu : le français reste en référence (grisé), on remplit seulement l'hébreu. */
export default function HebrewEditor({
  id,
  slug,
  fr,
  initial,
}: {
  id: string;
  slug: string;
  fr: { title: string; description: string; tip: string; ingredients: IngredientSection[]; steps: StepSection[] };
  initial: HeInput;
}) {
  const [v, setV] = useState<HeInput>(initial);
  // Pas de bouton d'enregistrement ici : les modifications hébreu sont gardées sur l'appareil
  // et enregistrées avec « Sauvegarder et publier » de la page française.
  const draftKey = `hk_he_draft_${id}`;
  const initialJson = useRef(JSON.stringify(initial));
  const restored = useRef(false);
  const [hasDraft, setHasDraft] = useState(false);
  useEffect(() => {
    try {
      const d = localStorage.getItem(draftKey);
      if (d) {
        setV(JSON.parse(d) as HeInput);
        setHasDraft(true);
      }
    } catch {}
    restored.current = true;
  }, [draftKey]);
  useEffect(() => {
    if (!restored.current) return;
    try {
      if (JSON.stringify(v) === initialJson.current) {
        localStorage.removeItem(draftKey);
        setHasDraft(false);
      } else {
        localStorage.setItem(draftKey, JSON.stringify(v));
        setHasDraft(true);
      }
    } catch {}
  }, [v, draftKey]);
  const touch = () => {};

  // Historique annuler / rétablir : une rafale de frappes (500 ms) = une seule étape
  const hist = useRef<{ past: HeInput[]; future: HeInput[]; burst: number | null }>({ past: [], future: [], burst: null });
  const [, bump] = useState(0);
  const upd = (f: (d: HeInput) => void) => {
    const h = hist.current;
    if (h.burst === null) {
      h.past.push(v);
      if (h.past.length > 100) h.past.shift();
      h.future = [];
    } else {
      window.clearTimeout(h.burst);
    }
    h.burst = window.setTimeout(() => {
      h.burst = null;
    }, 500);
    const d: HeInput = structuredClone(v);
    f(d);
    setV(d);
    touch();
  };
  const undo = () => {
    const h = hist.current;
    const prev = h.past.pop();
    if (!prev) return;
    if (h.burst !== null) window.clearTimeout(h.burst);
    h.burst = null;
    h.future.push(v);
    setV(prev);
    touch();
    bump((n) => n + 1);
  };
  const redo = () => {
    const h = hist.current;
    const next = h.future.pop();
    if (!next) return;
    h.past.push(v);
    setV(next);
    touch();
    bump((n) => n + 1);
  };

  // Le bloc disparaît quand le clavier du téléphone est ouvert
  const [kb, setKb] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const vv = window.visualViewport;
    const check = () => {
      const a = document.activeElement as HTMLElement | null;
      const typing = !!a && (a.tagName === "TEXTAREA" || a.tagName === "INPUT");
      // caché seulement si on tape ET que le clavier réduit vraiment l'écran (un champ resté actif après fermeture du clavier ne cache plus rien)
      const open = vv ? window.innerHeight - vv.height > 150 : true;
      setKb(typing && open && window.matchMedia("(pointer: coarse)").matches);
    };
    const fo = () => setTimeout(check, 50);
    window.addEventListener("focusin", check);
    window.addEventListener("focusout", fo);
    vv?.addEventListener("resize", check);
    return () => {
      window.removeEventListener("focusin", check);
      window.removeEventListener("focusout", fo);
      vv?.removeEventListener("resize", check);
    };
  }, []);

  return (
    <div className="he-ed">
      {mounted && createPortal(
        <div className={kb ? "ed-undo kb" : "ed-undo"} role="toolbar" aria-label="Annuler / rétablir">
          <button type="button" onClick={undo} disabled={hist.current.past.length === 0} aria-label="Annuler la dernière modification" title="Annuler">
            ←
          </button>
          <button type="button" onClick={redo} disabled={hist.current.future.length === 0} aria-label="Rétablir" title="Rétablir">
            →
          </button>
        </div>,
        document.body,
      )}
      <section className="adm-card">
        <h2 className="serif">Titre et textes</h2>
        <Field label="Titre" ref_={fr.title} value={v.title} onChange={(s) => upd((d) => void (d.title = s))} />
        {fr.description && <Field label="Description" ref_={fr.description} value={v.description} area onChange={(s) => upd((d) => void (d.description = s))} />}
        {fr.tip && <Field label="Astuce" ref_={fr.tip} value={v.tip} area onChange={(s) => upd((d) => void (d.tip = s))} />}
      </section>

      <section className="adm-card">
        <h2 className="serif">Ingrédients</h2>
        {fr.ingredients.map((g, i) => (
          <div key={i}>
            {g.section_fr && <Field label="Titre de section" ref_={g.section_fr} value={v.ings[i].section} onChange={(s) => upd((d) => void (d.ings[i].section = s))} />}
            {g.items.map((it, j) => (
              <div className="he-row" key={j}>
                <Field
                  label="Ingrédient"
                  ref_={[it.quantity, it.unit, it.name_fr].filter(Boolean).join(" ")}
                  value={v.ings[i].items[j].name}
                  onChange={(s) => upd((d) => void (d.ings[i].items[j].name = s))}
                />
                {it.notes_fr && (
                  <Field label="Note" ref_={it.notes_fr} value={v.ings[i].items[j].notes} onChange={(s) => upd((d) => void (d.ings[i].items[j].notes = s))} />
                )}
              </div>
            ))}
          </div>
        ))}
      </section>

      <section className="adm-card">
        <h2 className="serif">Étapes</h2>
        {fr.steps.map((g, i) => (
          <div key={i}>
            {g.section_fr && <Field label="Titre de section" ref_={g.section_fr} value={v.steps[i].section} onChange={(s) => upd((d) => void (d.steps[i].section = s))} />}
            {g.items.map((it, j) => (
              <div className="he-row" key={j}>
                {it.title_fr && (
                  <Field label={`Étape ${j + 1}`} ref_={it.title_fr} area value={v.steps[i].items[j].title} onChange={(s) => upd((d) => void (d.steps[i].items[j].title = s))} />
                )}
                {it.text_fr && (
                  <Field label={it.title_fr ? "Note de l'étape" : `Étape ${j + 1}`} ref_={it.text_fr} area value={v.steps[i].items[j].text} onChange={(s) => upd((d) => void (d.steps[i].items[j].text = s))} />
                )}
              </div>
            ))}
          </div>
        ))}
      </section>

      <div className="he-save">
        <p className="he-save-note">
          {hasDraft ? "Modifications gardées sur cet appareil. " : ""}
          L&apos;enregistrement se fait sur la page française, avec « Sauvegarder et publier ».{" "}
          <Link href={`/admin/modifier/${id}`}>Aller à la page française →</Link>
        </p>
      </div>
    </div>
  );
}
