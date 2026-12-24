"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { stripHe } from "@/lib/langPath";

/** Compteur d'audience maison. Un identifiant anonyme aléatoire (cookie « hk_vid », 13 mois, propre au site)
 *  permet de compter les visiteurs différents. Aucune donnée personnelle n'est envoyée. */

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY_ = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const uuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === "x" ? r : (r & 3) | 8).toString(16);
      });

function rpc(fn: string, body: object, keepalive = false) {
  return fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: KEY_, Authorization: `Bearer ${KEY_}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive,
  }).catch(() => {});
}

function visitorId(): string {
  const m = document.cookie.match(/(?:^|; )hk_vid=([^;]+)/);
  if (m) return m[1];
  const id = uuid();
  document.cookie = `hk_vid=${id}; max-age=${395 * 24 * 3600}; path=/; SameSite=Lax; Secure`;
  return id;
}

function sourceOf(): string {
  const ref = document.referrer;
  if (!ref) return "Direct";
  let host = "";
  try {
    host = new URL(ref).hostname.replace(/^www\./, "");
  } catch {
    return "Direct";
  }
  if (host === location.hostname.replace(/^www\./, "")) return "";
  if (/google\./.test(host)) return "Google";
  if (/whatsapp|wa\.me/.test(host)) return "WhatsApp";
  if (/facebook|fb\.com|instagram/.test(host)) return "Facebook / Instagram";
  if (/bing\.|duckduckgo|ecosia|yahoo/.test(host)) return "Autre moteur";
  return host.slice(0, 40);
}

export default function Tracker({ lang, loggedIn, disabled }: { lang: string; loggedIn: boolean; disabled: boolean }) {
  const path = stripHe(usePathname() ?? "/");
  const cur = useRef<{ id: string; since: number; acc: number } | null>(null);
  if (typeof window !== "undefined") (window as unknown as { __hkOff?: boolean }).__hkOff = disabled;

  const flush = (keepalive = true) => {
    const c = cur.current;
    if (!c) return;
    const total = c.acc + (c.since ? Date.now() - c.since : 0);
    rpc("track_leave", { p_id: c.id, p_secs: Math.round(total / 1000) }, keepalive);
  };

  // temps passé = temps où l'onglet est réellement visible
  useEffect(() => {
    if (disabled) return;
    const onVis = () => {
      const c = cur.current;
      if (!c) return;
      if (document.visibilityState === "hidden") {
        if (c.since) c.acc += Date.now() - c.since;
        c.since = 0;
        flush();
      } else {
        c.since = Date.now();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onVis);
    };
  }, [disabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // une ligne par page ouverte
  useEffect(() => {
    if (disabled || !path) return;
    if (/^\/(admin|auth|api)/.test(path)) return;
    if (/bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(navigator.userAgent)) return;

    flush(); // clôture la page précédente
    // visite guidée en cours : les pages montrées en exemple ne sont pas comptées
    try {
      if (sessionStorage.getItem("hk_touring")) {
        cur.current = null;
        return;
      }
    } catch {}
    const id = uuid();
    cur.current = { id, since: document.visibilityState === "visible" ? Date.now() : 0, acc: 0 };

    let session = "";
    let source: string | null = null;
    try {
      session = sessionStorage.getItem("hk_sid") ?? "";
      if (!session) {
        session = uuid();
        sessionStorage.setItem("hk_sid", session);
        source = sourceOf() || "Direct";
      }
    } catch {
      session = uuid();
    }
    const recipe = path.match(/^\/recettes\/([^/]+)/)?.[1] ?? null;
    const device = window.matchMedia("(pointer: coarse)").matches && window.innerWidth < 900 ? "mobile" : "desktop";
    rpc("track_hit", {
      p_id: id,
      p_visitor: visitorId(),
      p_session: session,
      p_path: path,
      p_recipe: recipe ? decodeURIComponent(recipe) : null,
      p_lang: lang,
      p_device: device,
      p_source: source,
      p_logged: loggedIn,
    });
  }, [path, disabled]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
