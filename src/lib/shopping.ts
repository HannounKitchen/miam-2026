"use client";

import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Aisle } from "@/lib/aisles";
import { findTarget, joinQty, type ShopItem } from "@/lib/shoppingMerge";

export { parseManual, shopLabel, splitList, type ShopItem } from "@/lib/shoppingMerge";

export type NewShopItem = { name: string; quantity: string; unit: string; aisle: Aisle; recipeId?: string | null; from?: string };

const KEY = "hk_shopping_v1";
export type Member = { kind: "member" | "invite"; ref: string; email: string; name: string | null; me: boolean };
type State = { items: ShopItem[]; userId: string | null; ready: boolean; listId: string | null; members: Member[] };
let state: State = { items: [], userId: null, ready: false, listId: null, members: [] };

// Un seul client pour tout ce module (nécessaire pour garder la connexion « en direct » ouverte)
let client: ReturnType<typeof createClient> | null = null;
const sbc = () => (client ??= createClient());
const listeners = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  listeners.forEach((l) => l());
};
const uid = () => Math.random().toString(36).slice(2, 10);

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

async function loadRemote(uid_: string, listId: string | null): Promise<ShopItem[] | null> {
  const r = await sbc()
    .from("shopping_items")
    .select(SELECT)
    .eq(listId ? "list_id" : "user_id", listId ?? uid_)
    .order("created_at")
    .order("id"); // les articles ajoutés ensemble ont la même date : sans ça, leur ordre change à chaque clic
  if (r.error) return null;
  return (r.data as unknown as Row[]).map(fromRow);
}

// ---------- écritures dans la base ----------
// On touche plus vite que le réseau ne répond. Deux règles : les écritures d'un même article partent l'une après
// l'autre, et une relecture faite pendant qu'une écriture était en route n'est jamais affichée.
let pending = 0; // écritures en route
let version = 0; // change à chaque écriture commencée ou terminée
let failed = false;
let reads = 0;
const queues = new Map<string, Promise<void>>();

function write(key: string, op: () => PromiseLike<{ error: unknown }>): Promise<void> {
  pending++;
  version++;
  const run = (queues.get(key) ?? Promise.resolve()).then(async () => {
    try {
      if ((await op()).error) failed = true;
    } catch {
      failed = true;
    }
    pending--;
    version++;
    if (!pending && failed) {
      failed = false;
      reloadSoon(); // pas enregistré : on réaffiche ce qu'il y a vraiment dans la base
    }
  });
  queues.set(key, run);
  return run;
}

/** Relit la liste ; si quelque chose a été écrit entre-temps, on recommence un peu plus tard. */
async function reload() {
  if (!state.userId) return;
  if (pending) return reloadSoon();
  const v = version;
  const read = ++reads;
  const r = await loadRemote(state.userId, state.listId);
  if (!r || read !== reads) return; // une relecture plus récente est partie
  if (v !== version) return reloadSoon();
  set({ items: r });
}

let started = false;
async function init() {
  if (started) return;
  started = true;
  const local = readLocal();
  try {
    const sb = sbc();
    const { data } = await sb.auth.getUser();
    const id = data.user?.id ?? null;
    if (!id) return set({ items: local, userId: null, ready: true });
    // Ma liste (éventuellement partagée). Si le partage n'est pas encore installé en base : liste personnelle d'avant.
    let listId: string | null = null;
    try {
      const r = await sb.rpc("my_shopping_list");
      if (!r.error && typeof r.data === "string") listId = r.data;
    } catch {}
    // Fusion unique des articles gardés sur l'appareil avant la connexion
    if (local.length) {
      const ins = await sb.from("shopping_items").insert(
        local.map((it) => ({
          user_id: id,
          ...(listId ? { list_id: listId } : {}),
          name: it.name,
          quantity: it.qty,
          unit: "",
          category: it.aisle,
          is_checked: it.checked,
        })),
      );
      if (!ins.error) writeLocal([]);
    }
    const remote = await loadRemote(id, listId);
    set({ items: remote ?? [], userId: id, listId, ready: true });
    if (listId) {
      await refreshMembers();
      startLive(listId);
    }
  } catch {
    set({ items: local, userId: null, ready: true });
  }
  await consolidate();
}

/** Regroupe les articles identiques déjà présents (une fois au chargement). */
async function consolidate() {
  const out: ShopItem[] = [];
  const changed: ShopItem[] = [];
  const gone: string[] = [];
  for (const it of state.items) {
    const hit = it.checked ? null : findTarget(out, it.name, { qty: it.qty, from: it.from });
    if (!hit) {
      out.push(it);
      continue;
    }
    out[out.indexOf(hit.it)] = hit.merged;
    gone.push(it.id);
    if (!changed.some((c) => c.id === hit.merged.id)) changed.push(hit.merged);
    else changed[changed.findIndex((c) => c.id === hit.merged.id)] = hit.merged;
  }
  if (!gone.length) return;
  set({ items: out });
  if (!state.userId) return writeLocal(out);
  const sb = sbc();
  for (const c of changed) await write(c.id, () => sb.from("shopping_items").update({ quantity: c.qty, unit: "" }).eq("id", c.id));
  await write("merge", () => sb.from("shopping_items").delete().in("id", gone));
}

export async function addShopItems(list: NewShopItem[]) {
  await init();
  if (!list.length) return;
  let items = [...state.items];
  const updated: ShopItem[] = [];
  const fresh: NewShopItem[] = [];
  for (const n of list) {
    const inc = { qty: joinQty(n.quantity, n.unit), from: n.from ?? "" };
    const hit = findTarget(items, n.name, inc);
    if (hit) {
      items = items.map((i) => (i.id === hit.it.id ? hit.merged : i));
      if (hit.merged.qty !== hit.it.qty) updated.push(hit.merged);
    } else {
      fresh.push(n);
      items.push({ id: uid(), name: n.name, qty: inc.qty, aisle: n.aisle, from: inc.from, checked: false });
    }
  }
  if (!state.userId) {
    writeLocal(items);
    return set({ items });
  }
  const sb = sbc();
  for (const u of updated) await write(u.id, () => sb.from("shopping_items").update({ quantity: u.qty, unit: "" }).eq("id", u.id));
  if (fresh.length) {
    await write("add", () =>
      sb.from("shopping_items").insert(
        fresh.map((n) => ({
          user_id: state.userId,
          ...(state.listId ? { list_id: state.listId } : {}),
          name: n.name,
          quantity: n.quantity,
          unit: n.unit,
          category: n.aisle,
          recipe_id: n.recipeId ?? null,
          is_checked: false,
        })),
      ),
    );
  }
  await reload();
}

export async function toggleShopItem(id: string) {
  const cur = state.items.find((i) => i.id === id);
  if (!cur) return;
  const items = state.items.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i));
  set({ items });
  if (!state.userId) return writeLocal(items);
  await write(id, () => sbc().from("shopping_items").update({ is_checked: !cur.checked }).eq("id", id));
}

/** Corrige un article à la main (nom, quantité) ou le change de rayon. Seuls les champs donnés sont écrits. */
export async function updateShopItem(id: string, patch: Partial<Pick<ShopItem, "name" | "qty" | "aisle">>) {
  const cur = state.items.find((i) => i.id === id);
  if (!cur) return;
  const next = { ...cur, ...patch };
  if (next.name === cur.name && next.qty === cur.qty && next.aisle === cur.aisle) return;
  const items = state.items.map((i) => (i.id === id ? next : i));
  set({ items });
  if (!state.userId) return writeLocal(items);
  const row: { name?: string; quantity?: string; unit?: string; category?: Aisle } = {};
  if (patch.name !== undefined) row.name = next.name;
  if (patch.qty !== undefined) Object.assign(row, { quantity: next.qty, unit: "" });
  if (patch.aisle !== undefined) row.category = next.aisle;
  await write(id, () => sbc().from("shopping_items").update(row).eq("id", id));
}

export async function clearChecked() {
  const gone = state.items.filter((i) => i.checked).map((i) => i.id);
  const items = state.items.filter((i) => !i.checked);
  set({ items });
  if (!state.userId) return writeLocal(items);
  if (gone.length) await write("clear", () => sbc().from("shopping_items").delete().in("id", gone));
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  init();
  return () => listeners.delete(l);
};
const SERVER: State = { items: [], userId: null, ready: false, listId: null, members: [] };
export function useShopping() {
  const s = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER,
  );
  return { items: s.items, ready: s.ready, loggedIn: !!s.userId, sharing: !!s.listId, members: s.members };
}

// ---------- partage de la liste + mise à jour en direct ----------
let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;
let liveStarted = false;
let timer: ReturnType<typeof setTimeout> | null = null;

/** Recharge les articles depuis la base (regroupe les rafales d'événements en un seul rechargement). */
function reloadSoon() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(reload, 200);
}

function startLive(listId: string) {
  const sb = sbc();
  if (channel) sb.removeChannel(channel);
  channel = sb
    .channel("shop-" + listId)
    .on("postgres_changes", { event: "*", schema: "public", table: "shopping_items", filter: `list_id=eq.${listId}` }, reloadSoon)
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "shopping_items" }, reloadSoon)
    .subscribe();
  if (liveStarted || typeof document === "undefined") return;
  liveStarted = true;
  // Filet de sécurité : au retour sur la page, et toutes les 20 s si la liste est partagée
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) reloadSoon();
  });
  window.setInterval(() => {
    if (!document.hidden && state.members.filter((m) => m.kind === "member").length > 1) reloadSoon();
  }, 20000);
}

export async function refreshMembers() {
  if (!state.listId) return;
  const r = await sbc().rpc("list_members", { l: state.listId });
  if (r.error || !Array.isArray(r.data)) return;
  const members = (r.data as { kind: string; ref: string; email: string; name: string | null; is_me: boolean }[]).map((m) => ({
    kind: m.kind === "invite" ? ("invite" as const) : ("member" as const),
    ref: m.ref,
    email: m.email,
    name: m.name,
    me: m.is_me,
  }));
  set({ members });
}

export type InviteResult = "ok" | "invalid" | "self" | "already" | "error";
export async function inviteMember(email: string): Promise<InviteResult> {
  if (!state.listId) return "error";
  const r = await sbc().rpc("invite_to_list", { l: state.listId, mail: email });
  if (r.error || typeof r.data !== "string") return "error";
  await refreshMembers();
  return r.data as InviteResult;
}

export async function cancelInvite(id: string) {
  await sbc().rpc("cancel_list_invite", { inv: id });
  await refreshMembers();
}

/** Quitter la liste partagée : on repart avec une nouvelle liste personnelle vide. */
export async function leaveList() {
  const sb = sbc();
  await sb.rpc("leave_shopping_list");
  const r = await sb.rpc("my_shopping_list");
  const listId = !r.error && typeof r.data === "string" ? r.data : null;
  set({ items: [], listId, members: [] });
  if (listId) {
    await refreshMembers();
    startLive(listId);
  }
}
