"use client";

import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Aisle } from "@/lib/aisles";
import { frName } from "@/lib/frNames";
import { correctName } from "@/lib/aisleWords";
import { heNameKey, heUnitKey, isHe, parseManualHe } from "@/lib/shoppingHe";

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

async function loadRemote(uid_: string, listId: string | null): Promise<ShopItem[] | null> {
  const r = await sbc()
    .from("shopping_items")
    .select(SELECT)
    .eq(listId ? "list_id" : "user_id", listId ?? uid_)
    .order("created_at");
  if (r.error) return null;
  return (r.data as unknown as Row[]).map(fromRow);
}

// ---------- fusion des articles identiques ----------
const strip = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Clé d'un nom : sans accents, sans « de / d' / du / des », au singulier. */
const nameKey = (n: string) =>
  isHe(n) ? heNameKey(n) : strip(n)
    .trim()
    .replace(/^(de la |de l['’]|de |d['’]\s*|du |des )/, "")
    .split(/\s+/)
    .map((w) => w.replace(/[sx]$/, ""))
    .join(" ");
const unitKey = (u: string) => isHe(u) ? heUnitKey(u) : strip(u).replace(/[.\s]/g, "").replace(/s$/, "");
/** « 1 gousse » → { num: 1, unit: "gousse" } ; null si ce n'est pas un nombre simple (« quelques », « 2-3 »…). */
function parseQty(q: string): { num: number; unit: string } | null {
  const m = q.trim().match(/^(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+))?\s*(.*)$/);
  if (!m) return null;
  if (/^(-|–|à)/.test(m[3])) return null;
  const num = m[2] ? Number(m[1]) / Number(m[2]) : Number(m[1].replace(",", "."));
  return Number.isFinite(num) ? { num, unit: m[3].trim() } : null;
}
const fmtNum = (v: number) => String(Math.round(v * 100) / 100).replace(".", ",");
const pluralUnit = (u: string, v: number) => (v >= 2 && /^[a-zéèêîôûàç]{4,}$/i.test(u) && !/[sx]$/i.test(u) ? u + "s" : u);

/** Ajoute `inc` à l'article `t` s'ils sont fusionnables : renvoie l'article mis à jour, ou null. */
function absorb(t: ShopItem, inc: { qty: string; from: string }): ShopItem | null {
  const from = !inc.from || t.from === inc.from || t.from.includes(inc.from) ? t.from : t.from ? `${t.from}, ${inc.from}` : inc.from;
  if (!inc.qty.trim()) return { ...t, from }; // déjà sur la liste
  if (!t.qty.trim()) return { ...t, qty: inc.qty, from };
  const a = parseQty(t.qty);
  const b = parseQty(inc.qty);
  if (!a || !b || unitKey(a.unit) !== unitKey(b.unit)) return null;
  const sum = a.num + b.num;
  const unit = pluralUnit(a.unit.length >= b.unit.length ? a.unit : b.unit, sum);
  return { ...t, qty: `${fmtNum(sum)}${unit ? " " + unit : ""}`, from };
}
const findTarget = (items: ShopItem[], name: string, inc: { qty: string; from: string }) => {
  const k = nameKey(name);
  for (const it of items) {
    if (it.checked || nameKey(it.name) !== k) continue;
    const merged = absorb(it, inc);
    if (merged) return { it, merged };
  }
  return null;
};

const UNITS =
  /^(g|kg|mg|ml|cl|dl|l|c\.? ?à ?[sc]\.?|cuill?[eè]res? à (?:soupe|caf[ée])|gousses?|bo[iî]tes?|bottes?|tranches?|pinc[ée]es?|feuilles?|branches?|sachets?|pots?|paquets?|verres?|bouteilles?|briques?|kilos?|grammes?|litres?|rouleaux?|packs?)$/i;
/** « sucre, poireau, 1,5 l de lait » → trois articles. Les virgules des nombres et des parenthèses ne coupent pas. */
export const splitList = (text: string): string[] =>
  text
    .split(/(?:[;\n]|,(?!\d)|(?<!\d),)(?![^()]*\))/)
    .map((x) => x.trim())
    .filter(Boolean);

/** Saisie rapide : « 3 carottes », « 200 g de farine » → quantité, unité, nom. */
export function parseManual(text: string): { name: string; quantity: string; unit: string } {
  const t = text.trim();
  if (isHe(t)) return parseManualHe(t);
  const m = t.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)\s*(.*)$/);
  const cap = (x: string) => {
    const c = correctName(x);
    return c.charAt(0).toUpperCase() + c.slice(1);
  };
  if (!m || !m[2]) return { name: cap(t), quantity: "", unit: "" };
  let rest = m[2].trim();
  let unit = "";
  const w = rest.match(/^(c\.? ?à ?[sc]\.?|cuill?[eè]res? à (?:soupe|caf[ée])|\S+)\s*(.*)$/i);
  if (w && UNITS.test(w[1]) && w[2]) {
    unit = w[1];
    rest = w[2];
  }
  rest = rest.replace(/^(de la |de l['’]|de |d['’]\s*|du |des )/i, "").trim();
  return { name: cap(rest), quantity: m[1], unit };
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
  for (const c of changed) await sb.from("shopping_items").update({ quantity: c.qty, unit: "" }).eq("id", c.id);
  await sb.from("shopping_items").delete().in("id", gone);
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
  for (const u of updated) await sb.from("shopping_items").update({ quantity: u.qty, unit: "" }).eq("id", u.id);
  if (fresh.length) {
    await sb.from("shopping_items").insert(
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
    );
  }
  const remote = await loadRemote(state.userId, state.listId);
  if (remote) set({ items: remote });
}

export async function toggleShopItem(id: string) {
  const cur = state.items.find((i) => i.id === id);
  if (!cur) return;
  const items = state.items.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i));
  set({ items });
  if (!state.userId) return writeLocal(items);
  await sbc().from("shopping_items").update({ is_checked: !cur.checked }).eq("id", id);
}

export async function clearChecked() {
  const gone = state.items.filter((i) => i.checked).map((i) => i.id);
  const items = state.items.filter((i) => !i.checked);
  set({ items });
  if (!state.userId) return writeLocal(items);
  if (gone.length) await sbc().from("shopping_items").delete().in("id", gone);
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

// ---------- partage de la liste + mise à jour en direct ----------
let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;
let liveStarted = false;
let timer: ReturnType<typeof setTimeout> | null = null;

/** Recharge les articles depuis la base (regroupe les rafales d'événements en un seul rechargement). */
function reloadSoon() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(async () => {
    if (!state.userId) return;
    const r = await loadRemote(state.userId, state.listId);
    if (r) set({ items: r });
  }, 200);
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
