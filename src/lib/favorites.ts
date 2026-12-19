"use client";

import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";

const LOCAL_KEY = "hk_favs";

type State = { ids: ReadonlySet<string>; userId: string | null; ready: boolean };
let state: State = { ids: new Set(), userId: null, ready: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  emit();
};

const readLocal = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  } catch {
    return [];
  }
};
const writeLocal = (ids: Iterable<string>) => {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify([...ids]));
  } catch {}
};

let started = false;
async function init() {
  if (started) return;
  started = true;
  const local = readLocal();
  try {
    const sb = createClient();
    const { data } = await sb.auth.getUser();
    const uid = data.user?.id ?? null;
    if (!uid) {
      set({ ids: new Set(local), userId: null, ready: true });
      return;
    }
    const rows = await sb.from("favorites").select("recipe_id").eq("user_id", uid);
    const remote = new Set<string>((rows.data ?? []).map((r) => r.recipe_id as string));
    // Fusionne une seule fois les favoris gardés sur l'appareil avant la connexion
    const toPush = local.filter((id) => !remote.has(id));
    if (toPush.length) {
      const ins = await sb.from("favorites").insert(toPush.map((recipe_id) => ({ user_id: uid, recipe_id })));
      if (!ins.error) toPush.forEach((id) => remote.add(id));
    }
    if (local.length) writeLocal([]);
    set({ ids: remote, userId: uid, ready: true });
  } catch {
    set({ ids: new Set(local), userId: null, ready: true });
  }
}

export async function toggleFavorite(recipeId: string) {
  const next = new Set(state.ids);
  const adding = !next.has(recipeId);
  if (adding) next.add(recipeId);
  else next.delete(recipeId);
  set({ ids: next });
  if (!state.userId) {
    writeLocal(next);
    return;
  }
  const sb = createClient();
  const res = adding
    ? await sb.from("favorites").insert({ user_id: state.userId, recipe_id: recipeId })
    : await sb.from("favorites").delete().eq("user_id", state.userId).eq("recipe_id", recipeId);
  if (res.error) {
    // échec : on annule l'affichage
    const back = new Set(state.ids);
    if (adding) back.delete(recipeId);
    else back.add(recipeId);
    set({ ids: back });
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  init();
  return () => listeners.delete(l);
};
const snapshot = () => state;
const SERVER_STATE: State = { ids: new Set(), userId: null, ready: false };
const serverSnapshot = () => SERVER_STATE;

export function useFavorites() {
  const s = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return { ids: s.ids, ready: s.ready, loggedIn: !!s.userId, userId: s.userId, toggle: toggleFavorite };
}
