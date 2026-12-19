"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type NotesLabels = {
  title: string;
  area: string;
  lockA: string;
  lockB: string;
  connect: string;
  privateTag: string;
  placeholder: string;
  saving: string;
  saved: string;
  chipTip: string;
  chipVariant: string;
  chipTime: string;
  demoNote: string;
  previewLabel: string;
  asVisitor: string;
  asMember: string;
  locale: string;
};

const SYNC = "hk:note";

/** Panneau « Mes notes ».
 *  Visiteur : aperçu verrouillé + invitation à se connecter.
 *  Connecté (démo : ?demo=notes) : note privée, enregistrement automatique, aides à la saisie.
 *  Pour l'instant la note est gardée sur l'appareil (localStorage) ; avec la connexion elle ira dans le compte. */
export default function NotesPanel({
  variant,
  slug,
  recipeId,
  userId,
  labels: L,
}: {
  variant: string;
  slug: string;
  recipeId: string;
  userId: string | null;
  labels: NotesLabels;
}) {
  const me = useId();
  const key = `hk_note_${slug}`;
  const connected = !!userId;
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [at, setAt] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const area = useRef<HTMLTextAreaElement>(null);

  // Relit la note enregistrée (compte si connecté)
  useEffect(() => {
    if (userId) {
      createClient()
        .from("recipe_notes")
        .select("body,updated_at")
        .eq("recipe_id", recipeId)
        .eq("user_id", userId)
        .maybeSingle()
        .then((r) => {
          if (r.data?.body) {
            setText(r.data.body as string);
            setAt(new Date(r.data.updated_at as string).getTime());
            setStatus("saved");
          }
        });
      return;
    }
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const d = JSON.parse(raw);
      setText(d.t ?? "");
      setAt(d.at ?? null);
      if (d.t) setStatus("saved");
    } catch {}
  }, [key, userId, recipeId]);

  // Synchronise les deux exemplaires du panneau (colonne latérale / sous les étapes)
  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent).detail;
      if (d.slug === slug && d.src !== me) {
        setText(d.t);
        setAt(d.at);
        setStatus("saved");
      }
    };
    window.addEventListener(SYNC, h);
    return () => window.removeEventListener(SYNC, h);
  }, [slug, me]);

  // Hauteur automatique de la zone de saisie
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 120)}px`;
  }, [text, connected]);

  const change = (v: string) => {
    setText(v);
    setStatus("saving");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const now = Date.now();
      if (userId) {
        createClient()
          .from("recipe_notes")
          .upsert({ user_id: userId, recipe_id: recipeId, body: v, updated_at: new Date(now).toISOString() })
          .then((r) => {
            if (r.error) setStatus("idle");
          });
      } else {
        try {
          localStorage.setItem(key, JSON.stringify({ t: v, at: now }));
        } catch {}
      }
      setAt(now);
      setStatus("saved");
      window.dispatchEvent(new CustomEvent(SYNC, { detail: { slug, t: v, at: now, src: me } }));
    }, 600);
  };

  const insert = (prefix: string) => {
    const sep = text && !text.endsWith("\n") ? "\n" : "";
    change(`${text}${sep}${prefix} `);
    requestAnimationFrame(() => {
      const el = area.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  };

  const time = at
    ? new Date(at).toLocaleTimeString(L.locale, { hour: "2-digit", minute: "2-digit" })
    : "";

  if (!connected) {
    return (
      <div className={`notes ${variant} locked`}>
        <div className="nt serif">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          {L.title}
        </div>
        <div className="area">{L.area}</div>
        <div className="lock">
          <span>
            🔒 <b>{L.lockA}</b> {L.lockB}
          </span>
          <Link className="cbtn" href="/connexion">
            {L.connect}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`notes ${variant} connected`}>
      <div className="nt serif">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
        </svg>
        {L.title}
        <span className="ntag">🔒 {L.privateTag}</span>
      </div>

      <div className="nchips">
        <button type="button" onClick={() => insert("💡")}>
          💡 {L.chipTip}
        </button>
        <button type="button" onClick={() => insert("🔁")}>
          🔁 {L.chipVariant}
        </button>
        <button type="button" onClick={() => insert("⏱")}>
          ⏱ {L.chipTime}
        </button>
      </div>

      <textarea
        ref={area}
        className="narea"
        value={text}
        placeholder={L.placeholder}
        onChange={(e) => change(e.target.value)}
        rows={4}
      />

      <div className="nfoot">
        <span className={`nstat ${status}`} aria-live="polite">
          {status === "saving" ? L.saving : status === "saved" ? `✓ ${L.saved}${time ? ` · ${time}` : ""}` : ""}
        </span>
        <span className="ncount">{text.length}</span>
      </div>

    </div>
  );
}
