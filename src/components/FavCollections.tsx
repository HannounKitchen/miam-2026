"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type FavItem = { id: string; card: ReactNode };
type Cat = { id: string; name: string };
type CatMap = Record<string, string[]>; // recetteId -> ids de catégories

export type FavLabels = {
  all: string;
  newCat: string;
  catPh: string;
  create: string;
  cancel: string;
  classify: string;
  classifyTitle: string;
  none: string;
  emptyCat: string;
  rename: string;
  del: string;
  delConfirm: string;
  done: string;
};

const CATS_KEY = "hk_fav_cats";
const MAP_KEY = "hk_fav_map";
const uid = () => Math.random().toString(36).slice(2, 9);

/** Favoris classés par catégories personnelles.
 *  Gardé sur l'appareil pour l'instant (localStorage) ; avec la connexion → compte (tables fav_collections). */
export default function FavCollections({ items, labels: L }: { items: FavItem[]; labels: FavLabels }) {
  const [cats, setCats] = useState<Cat[]>([]);
  const [map, setMap] = useState<CatMap>({});
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [sheet, setSheet] = useState<string | null>(null); // id de recette en cours de classement
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const addRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      setCats(JSON.parse(localStorage.getItem(CATS_KEY) || "[]"));
      setMap(JSON.parse(localStorage.getItem(MAP_KEY) || "{}"));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(CATS_KEY, JSON.stringify(cats));
      localStorage.setItem(MAP_KEY, JSON.stringify(map));
    } catch {}
  }, [cats, map, ready]);

  useEffect(() => {
    if (adding) addRef.current?.focus();
  }, [adding]);

  const create = (then?: (id: string) => void) => {
    const n = name.trim();
    if (!n) return;
    const id = uid();
    setCats((c) => [...c, { id, name: n }]);
    setName("");
    setAdding(false);
    then?.(id);
  };

  const toggle = (rid: string, cid: string) =>
    setMap((m) => {
      const cur = new Set(m[rid] ?? []);
      if (cur.has(cid)) cur.delete(cid);
      else cur.add(cid);
      return { ...m, [rid]: [...cur] };
    });

  const removeCat = (cid: string) => {
    if (!window.confirm(L.delConfirm)) return;
    setCats((c) => c.filter((x) => x.id !== cid));
    setMap((m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.filter((x) => x !== cid)])));
    setFilter("all");
    setEditing(null);
  };

  const saveRename = () => {
    const n = editName.trim();
    if (editing && n) setCats((c) => c.map((x) => (x.id === editing ? { ...x, name: n } : x)));
    setEditing(null);
  };

  const shown = filter === "all" ? items : items.filter((it) => (map[it.id] ?? []).includes(filter));
  const sheetItem = items.find((i) => i.id === sheet);
  const count = (cid: string) => items.filter((it) => (map[it.id] ?? []).includes(cid)).length;
  const current = cats.find((c) => c.id === filter);

  return (
    <>
      <div className="fc-bar" role="tablist">
        <button type="button" role="tab" aria-selected={filter === "all"} className={`fc-chip${filter === "all" ? " on" : ""}`} onClick={() => setFilter("all")}>
          {L.all} <em>{items.length}</em>
        </button>
        {cats.map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={filter === c.id} className={`fc-chip${filter === c.id ? " on" : ""}`} onClick={() => setFilter(c.id)}>
            {c.name} <em>{count(c.id)}</em>
          </button>
        ))}
        {adding ? (
          <form
            className="fc-new"
            onSubmit={(e) => {
              e.preventDefault();
              create();
            }}
          >
            <input ref={addRef} value={name} onChange={(e) => setName(e.target.value)} placeholder={L.catPh} maxLength={30} enterKeyHint="done" />
            <button type="submit" className="ok" disabled={!name.trim()}>{L.create}</button>
            <button type="button" onClick={() => { setAdding(false); setName(""); }}>{L.cancel}</button>
          </form>
        ) : (
          <button type="button" className="fc-chip fc-plus" onClick={() => setAdding(true)}>
            + {L.newCat}
          </button>
        )}
      </div>

      {current && (
        <div className="fc-manage">
          {editing === current.id ? (
            <form onSubmit={(e) => { e.preventDefault(); saveRename(); }}>
              <input autoFocus value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={30} />
              <button type="submit" className="ok">{L.done}</button>
            </form>
          ) : (
            <>
              <button type="button" onClick={() => { setEditing(current.id); setEditName(current.name); }}>{L.rename}</button>
              <button type="button" className="danger" onClick={() => removeCat(current.id)}>{L.del}</button>
            </>
          )}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="fc-empty">{L.emptyCat}</p>
      ) : (
        <div className="grid">
          {shown.map((it) => (
            <div className="fc-item" key={it.id}>
              {it.card}
              <button type="button" className="fc-tag" onClick={() => setSheet(it.id)} aria-label={L.classify} title={L.classify}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                </svg>
                {(map[it.id] ?? []).length > 0 && <b>{(map[it.id] ?? []).length}</b>}
              </button>
            </div>
          ))}
        </div>
      )}

      {sheetItem && (
        <div className="fc-ov" onClick={() => setSheet(null)}>
          <div className="fc-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={L.classifyTitle}>
            <div className="fc-sh-t">{L.classifyTitle}</div>
            {cats.length === 0 && <p className="fc-none">{L.none}</p>}
            <div className="fc-sh-list">
              {cats.map((c) => {
                const on = (map[sheetItem.id] ?? []).includes(c.id);
                return (
                  <button key={c.id} type="button" className={`fc-sh-row${on ? " on" : ""}`} onClick={() => toggle(sheetItem.id, c.id)}>
                    <span className="bx">{on && "✓"}</span>
                    {c.name}
                  </button>
                );
              })}
            </div>
            <form
              className="fc-sh-new"
              onSubmit={(e) => {
                e.preventDefault();
                create((id) => toggle(sheetItem.id, id));
              }}
            >
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={L.catPh} maxLength={30} enterKeyHint="done" />
              <button type="submit" disabled={!name.trim()}>+ {L.create}</button>
            </form>
            <button type="button" className="fc-sh-done" onClick={() => setSheet(null)}>{L.done}</button>
          </div>
        </div>
      )}
    </>
  );
}
