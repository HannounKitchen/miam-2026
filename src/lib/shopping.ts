"use client";

import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Aisle } from "@/lib/aisles";
import { frName } from "@/lib/frNames";

export type ShopItem = {
  id: string;
  name: string;
  qty: string; // « 200 g », « 4 »…
  aisle: Aisle;
  from: string; // titre de la recette d'origine (vide si ajout manuel)
  checked: boolean;
};
export type NewShopItem = { name: string; quantity: string; unit: string; aisle: Aisle; recipeId?: string | null; from?: string };

const KEY = "hk_shopping_v1";
type State = { items: ShopItem[]; userId: string | null; ready: boolean };
let state: State = { items: [], userId: null, ready: false };
const listeners = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  listeners.forEach((l) => l());
};
const uid = () => Math.random().toString(36).slice(2, 10);
const joinQty = (q: string, u: string) => [q, u].filter(Boolean).join(" ").trim();

const readLocal = (): ShopItem[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
};
const writeLocal = (items: ShopItem[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
};

type Row = {
  id: string;
  name: string;
  quantity: string | null;
  unit: string | null;
  category: string | null;
  is_checked: boolean;
  recipes: { title_fr: string } | null;
};
const fromRow = (r: Row): ShopItem => ({
  id: r.id,
  name: r.name,
  qty: joinQty(r.quantity ?? "", r.unit ?? ""),
  aisle: ((r.category as Aisle) || "other") as Aisle,
  from: r.recipes?.title_fr ?? "",
  checked: r.is_checked,
});
const SELECT = "id,name,quantity,unit,category,is_checked,recipes(title_fr)";

async function loadRemote(uid_: string): Promise<ShopItem[] | null> {
  const r = await createClient().from("shopping_items").select(SELECT).eq("user_id", uid_).order("created_at");
  if (r.error) return null;
  return (r.data as unknown as Row[]).map(fromRow);
}

let started = false;
async function init() {
  if (started) return;
  started = true;
  const local = readLocal();
  try {
    const sb = createClient();
    const { data } = await sb.auth.getUser();
    const id = data.user?.id ?? null;
    if (!id) return set({ items: local, userId: null, ready: true });
    // Fusion unique des articles gardés sur l'appareil avant la connexion
    if (local.length) {
      const ins = await sb.from("shopping_items").insert(
        local.map((it) => ({ user_id: id, name: it.name, quantity: it.qty, unit: "", category: it.aisle, is_checked: it.checked })),
      );
      if (!ins.error) writeLocal([]);
    }
    const remote = await loadRemote(id);
    set({ items: remote ?? [], userId: id, ready: true });
  } catch {
    set({ items: local, userId: null, ready: true });
  }
}

export async function addShopItems(list: NewShopItem[]) {
  await init();
  if (!list.length) return;
  if (!state.userId) {
    const next = [
      ...state.items,
      ...list.map((n) => ({ id: uid(), name: n.name, qty: joinQty(n.quantity, n.unit), aisle: n.aisle, from: n.from ?? "", checked: false })),
    ];
    writeLocal(next);
    return set({ items: next });
  }
  const sb = createClient();
  const ins = await sb.from("shopping_items").insert(
    list.map((n) => ({
      user_id: state.userId,
      name: n.name,
      quantity: n.quantity,
      unit: n.unit,
      category: n.aisle,
      recipe_id: n.recipeId ?? null,
      is_checked: false,
    })),
  );
  if (!ins.error) {
    const remote = await loadRemote(state.userId);
    if (remote) set({ items: remote });
  }
}

export async function toggleShopItem(id: string) {
  const cur = state.items.find((i) => i.id === id);
  if (!cur) return;
  const items = state.items.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i));
  set({ items });
  if (!state.userId) return writeLocal(items);
  await createClient().from("shopping_items").update({ is_checked: !cur.checked }).eq("id", id);
}

export async function clearChecked() {
  const gone = state.items.filter((i) => i.checked).map((i) => i.id);
  const items = state.items.filter((i) => !i.checked);
  set({ items });
  if (!state.userId) return writeLocal(items);
  if (gone.length) await createClient().from("shopping_items").delete().in("id", gone);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  init();
  return () => listeners.delete(l);
};
const SERVER: State = { items: [], userId: null, ready: false };
export function useShopping() {
  const s = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER,
  );
  return { items: s.items, ready: s.ready, loggedIn: !!s.userId };
}

/** Ligne d'un article, comme sur une liste papier : « 2 carottes », « 1 gousse d'ail », « 1 boîte de thon ». */
export function shopLabel(it: { name: string; qty: string }, lang: "fr" | "he" = "fr"): string {
  const q = it.qty.trim();
  if (!q) return it.name;
  if (lang === "he") return `${q} ${it.name}`;
  const m = q.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?(?:\s*(?:-|–|à)\s*\d+(?:[.,]\d+)?)?|quelques|un peu)\s*(.*)$/i);
  const num = m ? m[1] : q;
  const unit = m ? m[2] : "";
  const lower = it.name.charAt(0).toLowerCase() + it.name.slice(1);
  return `${q} ${frName(lower, num, unit)}`;
}
