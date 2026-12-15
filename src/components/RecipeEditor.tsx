"use client";

import { useEffect, useRef, useState } from "react";

export type EditorLabels = {
  photo: string;
  photoChange: string;
  photoRemove: string;
  title: string;
  titlePh: string;
  desc: string;
  descPh: string;
  info: string;
  prep: string;
  cook: string;
  rest: string;
  min: string;
  hour: string;
  servings: string;
  servingsPh: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  category: string;
  ingredients: string;
  ingPh: string;
  addIng: string;
  steps: string;
  stepPh: string;
  addStep: string;
  tip: string;
  tipOpt: string;
  tipPh: string;
  remove: string;
  saveTitle: string;
  saveInfo: string;
  draft: string;
  publish: string;
  saved: string;
  soon: string;
  categories: { value: string; label: string }[];
};

type Row = { id: number; text: string };
const DRAFT_KEY = "hk_recipe_draft";

/** Éditeur de recette (interface active ; l'enregistrement en base arrive avec la connexion).
 *  Photo : clic sur la case → ouvre la galerie de l'appareil. Brouillon : sauvegardé sur l'appareil. */
export default function RecipeEditor({ labels: L }: { labels: EditorLabels }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(10);
  const [photo, setPhoto] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [prep, setPrep] = useState({ v: "", u: "min" });
  const [cook, setCook] = useState({ v: "", u: "min" });
  const [rest, setRest] = useState({ v: "", u: "min" });
  const [servings, setServings] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [category, setCategory] = useState(L.categories[0]?.value ?? "");
  const [ings, setIngs] = useState<Row[]>([
    { id: 1, text: "" },
    { id: 2, text: "" },
    { id: 3, text: "" },
  ]);
  const [steps, setSteps] = useState<Row[]>([
    { id: 4, text: "" },
    { id: 5, text: "" },
  ]);
  const [tip, setTip] = useState("");
  const [flash, setFlash] = useState("");

  // Libère l'aperçu de la photo
  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo);
    };
  }, [photo]);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(URL.createObjectURL(f));
  };

  const addRow = (set: React.Dispatch<React.SetStateAction<Row[]>>) =>
    set((r) => [...r, { id: nextId.current++, text: "" }]);
  const delRow = (set: React.Dispatch<React.SetStateAction<Row[]>>, id: number) =>
    set((r) => (r.length > 1 ? r.filter((x) => x.id !== id) : r));
  const editRow = (set: React.Dispatch<React.SetStateAction<Row[]>>, id: number, text: string) =>
    set((r) => r.map((x) => (x.id === id ? { ...x, text } : x)));

  const say = (m: string) => {
    setFlash(m);
    setTimeout(() => setFlash(""), 3500);
  };

  // Brouillon local (texte seulement : la photo sera envoyée avec la connexion)
  const saveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ title, desc, prep, cook, rest, servings, difficulty, category, ings, steps, tip }),
      );
      say(L.saved);
    } catch {
      say(L.saved);
    }
  };

  // Restaure le brouillon
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      setTitle(d.title ?? "");
      setDesc(d.desc ?? "");
      if (d.prep) setPrep(d.prep);
      if (d.cook) setCook(d.cook);
      if (d.rest) setRest(d.rest);
      setServings(d.servings ?? "");
      if (d.difficulty) setDifficulty(d.difficulty);
      if (d.category) setCategory(d.category);
      if (Array.isArray(d.ings) && d.ings.length) setIngs(d.ings);
      if (Array.isArray(d.steps) && d.steps.length) setSteps(d.steps);
      setTip(d.tip ?? "");
      nextId.current = 1000;
    } catch {}
  }, []);

  const numOnly = (s: string) => s.replace(/[^\d]/g, "");
  const TimeField = ({
    label,
    val,
    set,
  }: {
    label: string;
    val: { v: string; u: string };
    set: (v: { v: string; u: string }) => void;
  }) => (
    <label className="fld">
      <span>{label}</span>
      <span className="ed-time">
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="0"
          value={val.v}
          onChange={(e) => set({ ...val, v: numOnly(e.target.value) })}
        />
        <select value={val.u} onChange={(e) => set({ ...val, u: e.target.value })}>
          <option value="min">{L.min}</option>
          <option value="h">{L.hour}</option>
        </select>
      </span>
    </label>
  );

  return (
    <form className="ed-form" onSubmit={(e) => e.preventDefault()}>
      <section className="ed-card">
        <div className="ed-top">
          {/* Clic → galerie de l'appareil */}
          <button
            type="button"
            className={photo ? "ed-photo has" : "ed-photo"}
            onClick={() => fileRef.current?.click()}
            aria-label={photo ? L.photoChange : L.photo}
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" />
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 7h3l2-2h8l2 2h3v12H3z" />
                  <circle cx="12" cy="13" r="3.5" />
                </svg>
                <span>{L.photo}</span>
              </>
            )}
            {photo && <span className="ed-photo-chg">{L.photoChange}</span>}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={onFile}
          />
          <div className="ed-top-fields">
            <label className="fld">
              <span>{L.title}</span>
              <input type="text" placeholder={L.titlePh} value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="fld">
              <span>{L.desc}</span>
              <textarea rows={2} placeholder={L.descPh} value={desc} onChange={(e) => setDesc(e.target.value)} />
            </label>
          </div>
        </div>
        {photo && (
          <button type="button" className="ed-photo-rm" onClick={() => setPhoto(null)}>
            {L.photoRemove}
          </button>
        )}
      </section>

      <section className="ed-card">
        <h2 className="ed-ttl">{L.info}</h2>
        <div className="ed-grid">
          <TimeField label={L.prep} val={prep} set={setPrep} />
          <TimeField label={L.cook} val={cook} set={setCook} />
          <TimeField label={L.rest} val={rest} set={setRest} />
          <label className="fld">
            <span>{L.servings}</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder={L.servingsPh}
              value={servings}
              onChange={(e) => setServings(numOnly(e.target.value))}
            />
          </label>
          <label className="fld">
            <span>{L.difficulty}</span>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="easy">{L.easy}</option>
              <option value="medium">{L.medium}</option>
              <option value="hard">{L.hard}</option>
            </select>
          </label>
          <label className="fld">
            <span>{L.category}</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {L.categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="ed-card">
        <h2 className="ed-ttl">{L.ingredients}</h2>
        <div className="ed-list">
          {ings.map((r) => (
            <div className="ed-row" key={r.id}>
              <input
                type="text"
                placeholder={L.ingPh}
                value={r.text}
                onChange={(e) => editRow(setIngs, r.id, e.target.value)}
              />
              <button type="button" className="ed-del" aria-label={L.remove} onClick={() => delRow(setIngs, r.id)}>
                ✕
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="ed-add" onClick={() => addRow(setIngs)}>
          + {L.addIng}
        </button>
      </section>

      <section className="ed-card">
        <h2 className="ed-ttl">{L.steps}</h2>
        <div className="ed-list">
          {steps.map((r, i) => (
            <div className="ed-step" key={r.id}>
              <span className="ed-num">{i + 1}</span>
              <textarea
                rows={2}
                placeholder={L.stepPh}
                value={r.text}
                onChange={(e) => editRow(setSteps, r.id, e.target.value)}
              />
              <button type="button" className="ed-del" aria-label={L.remove} onClick={() => delRow(setSteps, r.id)}>
                ✕
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="ed-add" onClick={() => addRow(setSteps)}>
          + {L.addStep}
        </button>
      </section>

      <section className="ed-card">
        <h2 className="ed-ttl">
          {L.tip} <small>({L.tipOpt})</small>
        </h2>
        <textarea rows={2} placeholder={L.tipPh} value={tip} onChange={(e) => setTip(e.target.value)} />
      </section>

      <section className="ed-publish">
        <div className="ed-pub-info">
          <b>{L.saveTitle}</b>
          <small>{L.saveInfo}</small>
        </div>
        <div className="ed-pub-actions">
          <button type="button" className="pbtn" onClick={saveDraft}>
            {L.draft}
          </button>
          <button type="button" className="pbtn primary" onClick={() => say(L.soon)}>
            {L.publish}
          </button>
        </div>
        {flash && <p className="ed-flash">{flash}</p>}
      </section>
    </form>
  );
}
