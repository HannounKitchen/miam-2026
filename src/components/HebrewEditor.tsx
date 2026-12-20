"use client";

import Link from "next/link";
import { useState } from "react";
import { saveHebrew, type HeInput } from "@/app/admin/actions";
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
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");

  const save = async () => {
    setState("busy");
    try {
      const r = await saveHebrew(id, v);
      setState(r.ok ? "ok" : "err");
    } catch {
      setState("err");
    }
  };
  const touch = () => state !== "idle" && setState("idle");
  const upd = (f: (d: HeInput) => void) => {
    const d: HeInput = structuredClone(v);
    f(d);
    setV(d);
    touch();
  };

  return (
    <div className="he-ed">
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
                  <Field label={it.title_fr ? "Précision" : `Étape ${j + 1}`} ref_={it.text_fr} area value={v.steps[i].items[j].text} onChange={(s) => upd((d) => void (d.steps[i].items[j].text = s))} />
                )}
              </div>
            ))}
          </div>
        ))}
      </section>

      <div className="he-save">
        {state === "ok" && <span className="sugg-ok">✓ Enregistré. <Link href={`/recettes/${slug}`}>Voir la recette</Link></span>}
        {state === "err" && <span className="sugg-err">Enregistrement impossible, réessayez.</span>}
        <button type="button" className="sugg-btn" onClick={save} disabled={state === "busy"}>
          {state === "busy" ? "Enregistrement…" : "Enregistrer la version hébreu"}
        </button>
      </div>
    </div>
  );
}
