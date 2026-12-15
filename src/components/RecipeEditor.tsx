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
  addSection: string;
  sectionPh: string;
  removeSection: string;
  stepPhoto: string;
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

type Row = { id: number; text: string; photo?: string | null };
type Group = { id: number; name: string; rows: Row[] };
const DRAFT_KEY = "hk_recipe_draft_v2";
type Time = { v: string; u: string };
const numOnly = (s: string) => s.replace(/[^\d]/g, "");

/** Défini HORS du composant : sinon il est recréé à chaque frappe et le champ perd le focus (clavier qui se ferme). */
function TimeField({
  label,
  val,
  set,
  min,
  hour,
}: {
  label: string;
  val: Time;
  set: (v: Time) => void;
  min: string;
  hour: string;
}) {
  return (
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
          <option value="min">{min}</option>
          <option value="h">{hour}</option>
        </select>
      </span>
    </label>
  );
}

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
  const [ings, setIngs] = useState<Group[]>([
    { id: 1, name: "", rows: [{ id: 2, text: "" }, { id: 3, text: "" }, { id: 4, text: "" }] },
  ]);
  const [steps, setSteps] = useState<Group[]>([
    { id: 5, name: "", rows: [{ id: 6, text: "" }, { id: 7, text: "" }] },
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

  type SetG = React.Dispatch<React.SetStateAction<Group[]>>;
  const newId = () => nextId.current++;
  const addRow = (set: SetG, gid: number) =>
    set((g) => g.map((x) => (x.id === gid ? { ...x, rows: [...x.rows, { id: newId(), text: "" }] } : x)));
  const delRow = (set: SetG, gid: number, id: number) =>
    set((g) =>
      g.map((x) =>
        x.id === gid && x.rows.length > 1 ? { ...x, rows: x.rows.filter((r) => r.id !== id) } : x,
      ),
    );
  const editRow = (set: SetG, gid: number, id: number, patch: Partial<Row>) =>
    set((g) =>
      g.map((x) =>
        x.id === gid ? { ...x, rows: x.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) } : x,
      ),
    );
  const addGroup = (set: SetG) =>
    set((g) => [...g, { id: newId(), name: "", rows: [{ id: newId(), text: "" }] }]);
  const delGroup = (set: SetG, gid: number) => set((g) => (g.length > 1 ? g.filter((x) => x.id !== gid) : g));
  const nameGroup = (set: SetG, gid: number, name: string) =>
    set((g) => g.map((x) => (x.id === gid ? { ...x, name } : x)));
  const pickStepPhoto = (gid: number, id: number, f?: File) => {
    if (!f) return;
    editRow(setSteps, gid, id, { photo: URL.createObjectURL(f) });
  };

  const say = (m: string) => {
    setFlash(m);
    setTimeout(() => setFlash(""), 3500);
  };

  // Brouillon local (texte seulement : la photo sera envoyée avec la connexion)
  const saveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          title, desc, prep, cook, rest, servings, difficulty, category, ings, tip,
          steps: steps.map((g) => ({ ...g, rows: g.rows.map((r) => ({ id: r.id, text: r.text })) })),
        }),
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
          <TimeField label={L.prep} val={prep} set={setPrep} min={L.min} hour={L.hour} />
          <TimeField label={L.cook} val={cook} set={setCook} min={L.min} hour={L.hour} />
          <TimeField label={L.rest} val={rest} set={setRest} min={L.min} hour={L.hour} />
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
        {ings.map((g, gi) => (
          <div className="ed-group" key={g.id}>
            {gi > 0 && (
              <div className="ed-ghead">
                <input
                  type="text"
                  className="ed-gname"
                  placeholder={L.sectionPh}
                  value={g.name}
                  onChange={(e) => nameGroup(setIngs, g.id, e.target.value)}
                />
                <button type="button" className="ed-del" aria-label={L.removeSection} onClick={() => delGroup(setIngs, g.id)}>
                  ✕
                </button>
              </div>
            )}
            <div className="ed-list">
              {g.rows.map((r) => (
                <div className="ed-row" key={r.id}>
                  <input
                    type="text"
                    placeholder={L.ingPh}
                    value={r.text}
                    onChange={(e) => editRow(setIngs, g.id, r.id, { text: e.target.value })}
                  />
                  <button type="button" className="ed-del" aria-label={L.remove} onClick={() => delRow(setIngs, g.id, r.id)}>
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="ed-add" onClick={() => addRow(setIngs, g.id)}>
              + {L.addIng}
            </button>
          </div>
        ))}
        <button type="button" className="ed-add ed-add-sec" onClick={() => addGroup(setIngs)}>
          + {L.addSection}
        </button>
      </section>

      <section className="ed-card">
        <h2 className="ed-ttl">{L.steps}</h2>
        {steps.map((g, gi) => {
          const before = steps.slice(0, gi).reduce((n, x) => n + x.rows.length, 0);
          return (
            <div className="ed-group" key={g.id}>
              {gi > 0 && (
                <div className="ed-ghead">
                  <input
                    type="text"
                    className="ed-gname"
                    placeholder={L.sectionPh}
                    value={g.name}
                    onChange={(e) => nameGroup(setSteps, g.id, e.target.value)}
                  />
                  <button type="button" className="ed-del" aria-label={L.removeSection} onClick={() => delGroup(setSteps, g.id)}>
                    ✕
                  </button>
                </div>
              )}
              <div className="ed-list">
                {g.rows.map((r, i) => (
                  <div className="ed-stepwrap" key={r.id}>
                    <div className="ed-step">
                      <span className="ed-num">{before + i + 1}</span>
                      <textarea
                        rows={2}
                        placeholder={L.stepPh}
                        value={r.text}
                        onChange={(e) => editRow(setSteps, g.id, r.id, { text: e.target.value })}
                      />
                      <label className="ed-del ed-gal" title={L.stepPhoto} aria-label={L.stepPhoto}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="16" rx="2.5" />
                          <circle cx="9" cy="10" r="1.7" />
                          <path d="M21 16l-5-5-8 8" />
                        </svg>
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) => {
                            pickStepPhoto(g.id, r.id, e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <button type="button" className="ed-del" aria-label={L.remove} onClick={() => delRow(setSteps, g.id, r.id)}>
                        ✕
                      </button>
                    </div>
                    {r.photo && (
                      <div className="ed-stepimg">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.photo} alt="" />
                        <button type="button" onClick={() => editRow(setSteps, g.id, r.id, { photo: null })}>
                          {L.photoRemove}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" className="ed-add" onClick={() => addRow(setSteps, g.id)}>
                + {L.addStep}
              </button>
            </div>
          );
        })}
        <button type="button" className="ed-add ed-add-sec" onClick={() => addGroup(setSteps)}>
          + {L.addSection}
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
