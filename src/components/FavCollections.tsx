"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/Link";
import Image from "next/image";
import { useFavorites } from "@/lib/favorites";
import { createClient } from "@/lib/supabase/client";
import FavStar from "@/components/FavStar";

type Cat = { id: string; name: string };
type CatMap = Record<string, string[]>; // recetteId -> ids de catégories
type Card = { id: string; slug: string; title: string; cover: string | null; featured: boolean; meta: string[] };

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
  emptyAll: string;
  rename: string;
  del: string;
  delConfirm: string;
  done: string;
  featured: string;
  addFav: string;
  loginHint: string;
  loginCta: string;
};

const CATS_KEY = "hk_fav_cats";
const MAP_KEY = "hk_fav_map";
const uid = () => Math.random().toString(36).slice(2, 9);
const FALLBACKS = ["a", "b", "c", "d", "e", "f"];

/** Favoris + catégories personnelles.
 *  Connecté : tout vit dans le compte (tables favorites / fav_collections). Visiteur : sur l'appareil. */
export default function FavCollections({ lang, labels: L }: { lang: "fr" | "he"; labels: FavLabels }) {
  const { ids, ready, loggedIn, userId } = useFavorites();
  const [cards, setCards] = useState<Record<string, Card>>({});
  const [cats, setCats] = useState<Cat[]>([]);
  const [map, setMap] = useState<CatMap>({});
  const [filter, setFilter] = useState<string>("all");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [sheet, setSheet] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const addRef = useRef<HTMLInputElement>(null);

  // --- cartes des recettes favorites
  const idList = useMemo(() => [...ids].sort().join(","), [ids]);
  useEffect(() => {
    if (!ready || !idList) return;
    const missing = idList.split(",").filter((id) => !cards[id]);
    if (!missing.length) return;
    fetch(`/api/fav-cards?lang=${lang}&ids=${missing.join(",")}`)
      .then((r) => r.json())
      .then((list: Card[]) => setCards((c) => ({ ...c, ...Object.fromEntries(list.map((x) => [x.id, x])) })))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idList, ready, lang]);

  // --- chargement des catégories (compte ou appareil)
  useEffect(() => {
    if (!ready) return;
    (async () => {
      if (!loggedIn) {
        try {
          setCats(JSON.parse(localStorage.getItem(CATS_KEY) || "[]"));
          setMap(JSON.parse(localStorage.getItem(MAP_KEY) || "{}"));
        } catch {}
        return;
      }
      const sb = createClient();
      const c = await sb.from("fav_collections").select("id,name").order("created_at");
      const it = await sb.from("fav_collection_items").select("collection_id,recipe_id");
      if (c.error) return; // tables pas encore créées : on reste vide sans planter
      setCats((c.data ?? []) as Cat[]);
      const m: CatMap = {};
      (it.data ?? []).forEach((x) => (m[x.recipe_id as string] = [...(m[x.recipe_id as string] ?? []), x.collection_id as string]));
      setMap(m);
    })();
  }, [ready, loggedIn]);

  const saveLocal = useCallback((c: Cat[], m: CatMap) => {
    try {
      localStorage.setItem(CATS_KEY, JSON.stringify(c));
      localStorage.setItem(MAP_KEY, JSON.stringify(m));
    } catch {}
  }, []);

  useEffect(() => {
    if (adding) addRef.current?.focus();
  }, [adding]);

  const create = async (then?: (id: string) => void) => {
    const n = name.trim();
    if (!n) return;
    let id = uid();
    if (loggedIn && userId) {
      const r = await createClient().from("fav_collections").insert({ user_id: userId, name: n }).select("id").single();
      if (r.error || !r.data) return;
      id = r.data.id as string;
    }
    const next = [...cats, { id, name: n }];
    setCats(next);
    if (!loggedIn) saveLocal(next, map);
    setName("");
    setAdding(false);
    then?.(id);
  };

  const toggle = async (rid: string, cid: string) => {
    const has = (map[rid] ?? []).includes(cid);
    const nextMap = { ...map, [rid]: has ? (map[rid] ?? []).filter((x) => x !== cid) : [...(map[rid] ?? []), cid] };
    setMap(nextMap);
    if (!loggedIn) return saveLocal(cats, nextMap);
    const sb = createClient();
    if (has) await sb.from("fav_collection_items").delete().eq("collection_id", cid).eq("recipe_id", rid);
    else await sb.from("fav_collection_items").insert({ collection_id: cid, recipe_id: rid });
  };

  const removeCat = async (cid: string) => {
    if (!window.confirm(L.delConfirm)) return;
    const nextCats = cats.filter((x) => x.id !== cid);
    const nextMap = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, v.filter((x) => x !== cid)]));
    setCats(nextCats);
    setMap(nextMap);
    setFilter("all");
    setEditing(null);
    if (!loggedIn) saveLocal(nextCats, nextMap);
    else await createClient().from("fav_collections").delete().eq("id", cid);
  };

  const saveRename = async () => {
    const n = editName.trim();
    const cid = editing;
    setEditing(null);
    if (!cid || !n) return;
    const nextCats = cats.map((x) => (x.id === cid ? { ...x, name: n } : x));
    setCats(nextCats);
    if (!loggedIn) saveLocal(nextCats, map);
    else await createClient().from("fav_collections").update({ name: n }).eq("id", cid);
  };

  const favCards = [...ids].map((id) => cards[id]).filter(Boolean);
  const shown = filter === "all" ? favCards : favCards.filter((c) => (map[c.id] ?? []).includes(filter));
  const sheetItem = sheet ? cards[sheet] : null;
  const count = (cid: string) => favCards.filter((c) => (map[c.id] ?? []).includes(cid)).length;
  const current = cats.find((c) => c.id === filter);

  return (
    <>
      {ready && !loggedIn && (
        <p className="fc-login">
          {L.loginHint} <Link href="/connexion?next=/mes-favoris">{L.loginCta}</Link>
        </p>
      )}

      <div className="fc-bar" role="tablist">
        <button type="button" role="tab" aria-selected={filter === "all"} className={`fc-chip${filter === "all" ? " on" : ""}`} onClick={() => setFilter("all")}>
          {L.all} <em>{ids.size}</em>
        </button>
        {cats.map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={filter === c.id} className={`fc-chip${filter === c.id ? " on" : ""}`} onClick={() => setFilter(c.id)}>
            {c.name} <em>{count(c.id)}</em>
          </button>
        ))}
        {adding ? (
          <form className="fc-new" onSubmit={(e) => { e.preventDefault(); create(); }}>
            <input ref={addRef} value={name} onChange={(e) => setName(e.target.value)} placeholder={L.catPh} maxLength={30} enterKeyHint="done" />
            <button type="submit" className="ok" disabled={!name.trim()}>{L.create}</button>
            <button type="button" onClick={() => { setAdding(false); setName(""); }}>{L.cancel}</button>
          </form>
        ) : (
          <button type="button" className="fc-chip fc-plus" onClick={() => setAdding(true)}>+ {L.newCat}</button>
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

      {ready && shown.length === 0 ? (
        <p className="fc-empty">{filter === "all" ? L.emptyAll : L.emptyCat}</p>
      ) : (
        <div className="grid">
          {shown.map((c, i) => (
            <div className="fc-item" key={c.id}>
              <Link className="card" href={`/recettes/${c.slug}`}>
                <div className={`ph ${FALLBACKS[i % FALLBACKS.length]}`}>
                  {c.cover && <Image src={c.cover} alt={c.title} fill sizes="(max-width:760px) 45vw, 360px" style={{ objectFit: "cover" }} />}
                  {c.featured && <span className="badge">{L.featured}</span>}
                  <FavStar recipeId={c.id} label={L.addFav} />
                </div>
                <div className="body">
                  <h3 className="serif">{c.title}</h3>
                  <div className="m">
                    {c.meta.map((p, k) => (
                      <span key={k}>{k > 0 && <span aria-hidden> · </span>}{p}</span>
                    ))}
                  </div>
                </div>
              </Link>
              <button type="button" className="fc-tag" onClick={() => setSheet(c.id)} aria-label={L.classify} title={L.classify}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                </svg>
                {(map[c.id] ?? []).length > 0 && <b>{(map[c.id] ?? []).length}</b>}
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
            <form className="fc-sh-new" onSubmit={(e) => { e.preventDefault(); create((id) => toggle(sheetItem.id, id)); }}>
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
