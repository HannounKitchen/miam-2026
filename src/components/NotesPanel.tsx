"use client";

import Link from "@/components/Link";
import { useRouter } from "next/navigation";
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
  save: string;
  unsaved: string;
  saved: string;
  suggTitle: string;
  suggPlaceholder: string;
  suggSend: string;
  suggThanks: string;
  suggError: string;
  suggUnsent: string;
  suggLockB: string;
  suggSending: string;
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
  const [status, setStatus] = useState<"idle" | "dirty" | "saving" | "saved">("idle");
  const [at, setAt] = useState<number | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  const sKey = `hk_sugg_${slug}`;
  const [sugg, setSugg] = useState("");
  const [sBusy, setSBusy] = useState(false);
  const [sDone, setSDone] = useState(false);
  const [sErr, setSErr] = useState(false);
  const sArea = useRef<HTMLTextAreaElement>(null);

  // Après connexion, on retrouve le texte déjà tapé
  useEffect(() => {
    if (!userId) return;
    try {
      const t = localStorage.getItem(sKey);
      if (t) {
        setSugg(t);
        localStorage.removeItem(sKey);
      }
    } catch {}
  }, [userId, sKey]);

  const sendSugg = async () => {
    const t = sugg.trim();
    if (!userId) {
      try {
        if (t) localStorage.setItem(sKey, t);
      } catch {}
      router.push(`/connexion?next=${encodeURIComponent(`/recettes/${slug}`)}`);
      return;
    }
    if (!t || sBusy) return;
    setSBusy(true);
    setSErr(false);
    const r = await createClient().from("recipe_suggestions").insert({ recipe_id: recipeId, user_id: userId, body: t.slice(0, 2000) });
    setSBusy(false);
    if (r.error) {
      setSErr(true);
      return;
    }
    setSugg("");
    setSDone(true);
  };

  const suggIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
  // Visiteur : même aperçu flouté + invitation que « Mes notes »
  const suggBox = !userId ? (
    <div className={`notes sugg-card ${variant} locked`}>
      <div className="nt serif">
        {suggIcon}
        {L.suggTitle}
      </div>
      <div className="area">{L.suggPlaceholder}</div>
      <div className="lock">
        <span>
          🔒 <b>{L.lockA}</b> {L.suggLockB}
        </span>
        <Link className="cbtn" href={`/connexion?next=${encodeURIComponent(`/recettes/${slug}`)}`}>
          {L.connect}
        </Link>
      </div>
    </div>
  ) : (
    <div className={`notes sugg-card ${variant} connected`}>
      <div className="nt serif">
        {suggIcon}
        {L.suggTitle}
      </div>
      <textarea
        ref={sArea}
        className="narea"
        value={sugg}
        placeholder={L.suggPlaceholder}
        onChange={(e) => {
          setSugg(e.target.value);
          setSDone(false);
          setSErr(false);
        }}
        rows={3}
        maxLength={2000}
      />
      <div className="nfoot">
        <span className={`nstat ${sBusy ? "saving" : sErr ? "err" : sDone ? "saved" : ""}`} aria-live="polite">
          {sBusy ? L.suggSending : sErr ? L.suggError : sDone ? `✓ ${L.suggThanks}` : sugg.trim() ? L.suggUnsent : ""}
        </span>
        <button type="button" className="nsave" onClick={sendSugg} disabled={sBusy || !sugg.trim()}>
          {L.suggSend}
        </button>
      </div>
    </div>
  );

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
        setStatus(d.st);
      }
    };
    window.addEventListener(SYNC, h);
    return () => window.removeEventListener(SYNC, h);
  }, [slug, me]);

  // Hauteur automatique des deux zones de saisie (mêmes règles)
  useEffect(() => {
    const el = sArea.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 120)}px`;
  }, [sugg]);

  // Hauteur automatique de la zone de saisie
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 120)}px`;
  }, [text, connected]);

  const broadcast = (t: string, a: number | null, st: string) =>
    window.dispatchEvent(new CustomEvent(SYNC, { detail: { slug, t, at: a, st, src: me } }));

  // Rien n'est enregistré tant qu'on ne clique pas sur « Enregistrer »
  const change = (v: string) => {
    setText(v);
    setStatus("dirty");
    broadcast(v, at, "dirty");
  };

  const save = async () => {
    if (status === "saving") return;
    const now = Date.now();
    setStatus("saving");
    if (userId) {
      const r = await createClient()
        .from("recipe_notes")
        .upsert({ user_id: userId, recipe_id: recipeId, body: text, updated_at: new Date(now).toISOString() });
      if (r.error) {
        setStatus("dirty");
        return;
      }
    } else {
      try {
        localStorage.setItem(key, JSON.stringify({ t: text, at: now }));
      } catch {}
    }
    setAt(now);
    setStatus("saved");
    broadcast(text, now, "saved");
  };

  const time = at
    ? new Date(at).toLocaleTimeString(L.locale, { hour: "2-digit", minute: "2-digit" })
    : "";

  if (!connected) {
    return (
      <>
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
      {suggBox}
      </>
    );
  }

  return (
    <>
    <div className={`notes ${variant} connected`}>
      <div className="nt serif">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
        </svg>
        {L.title}
        <span className="ntag">🔒 {L.privateTag}</span>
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
          {status === "saving"
            ? L.saving
            : status === "saved"
              ? `✓ ${L.saved}${time ? ` · ${time}` : ""}`
              : status === "dirty"
                ? L.unsaved
                : ""}
        </span>
        <button type="button" className="nsave" onClick={save} disabled={status !== "dirty"}>
          {L.save}
        </button>
      </div>

    </div>
    {suggBox}
    </>
  );
}
