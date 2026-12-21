"use client";

import { useState } from "react";
import { applyPolish } from "@/app/admin/actions";
import type { PolishResult } from "@/lib/aiPolish";

type Phase = "idle" | "loading" | "preview" | "applying";

const ERR: Record<string, string> = {
  "no-key": "La clé de l'IA n'est pas configurée sur le site.",
  forbidden: "Réservé aux administrateurs.",
  refusal: "L'IA a refusé de traiter cette recette. Réessayez ou corrigez à la main.",
  "too-long": "La recette est trop longue pour être traitée en une fois.",
  shape: "L'IA a renvoyé une recette de forme différente. Réessayez.",
  api: "L'IA n'a pas répondu. Réessayez dans un instant.",
};

/** Bouton de fin de recette (admin) : corrige le français, traduit en hébreu et calcule calories + protéines.
 *  Rien n'est enregistré avant que l'admin ait vu le résumé et cliqué sur « Appliquer ». */
export default function AiPolish({ getId, isDirty, servings }: { getId: () => string | null; isDirty: () => boolean; servings: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [res, setRes] = useState<PolishResult | null>(null);
  const [msg, setMsg] = useState("");

  const run = async () => {
    setMsg("");
    const id = getId();
    if (!id || isDirty()) {
      setMsg("Enregistrez d'abord la recette (brouillon ou publiée), puis relancez : l'IA travaille sur la version enregistrée.");
      return;
    }
    setPhase("loading");
    try {
      const r = await fetch("/api/ai/polish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const d = await r.json();
      if (!r.ok) {
        setMsg(ERR[d?.error as string] ?? "Une erreur est survenue. Réessayez.");
        setPhase("idle");
        return;
      }
      setRes(d as PolishResult);
      setPhase("preview");
    } catch {
      setMsg(ERR.api);
      setPhase("idle");
    }
  };

  const apply = async () => {
    const id = getId();
    if (!id || !res) return;
    setPhase("applying");
    const r = await applyPolish(id, res).catch(() => ({ ok: false }));
    if (!r.ok) {
      setMsg("L'enregistrement a échoué. Rien n'a été modifié.");
      setPhase("preview");
      return;
    }
    window.location.reload(); // l'éditeur se recharge avec le français corrigé
  };

  return (
    <section className="ed-card ed-ai">
      <h2 className="ed-ttl">
        Correction, hébreu et nutrition <small>(IA)</small>
      </h2>
      {phase === "idle" || phase === "loading" ? (
        <>
          <p className="ed-ai-sub">
            Un seul clic : corrige les fautes (titre, ingrédients, étapes), traduit la recette en hébreu et calcule les calories et protéines par portion.
            Vous voyez le résumé avant d&apos;appliquer quoi que ce soit.
          </p>
          <button type="button" className="pbtn primary" disabled={phase === "loading"} onClick={run}>
            {phase === "loading" ? "L'IA travaille… (jusqu'à une minute)" : "✦ Corriger, traduire et calculer"}
          </button>
        </>
      ) : res ? (
        <div className="ed-ai-prev">
          <h3>Corrections du français ({res.corrections.length})</h3>
          {res.corrections.length ? (
            <ul>
              {res.corrections.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          ) : (
            <p>Aucune faute détectée.</p>
          )}
          <h3>Hébreu</h3>
          <p dir="rtl" className="ed-ai-he">
            {res.title_he || "—"}
          </p>
          <p className="ed-ai-sub">
            Titre, description, astuce, ingrédients et étapes traduits. Les traductions existantes seront remplacées ; vous pouvez ensuite les retoucher dans l&apos;éditeur hébreu.
          </p>
          <h3>Nutrition par portion</h3>
          {res.calories != null && res.protein != null ? (
            <p>
              ≈ {res.calories} kcal · {res.protein} g de protéines
            </p>
          ) : (
            <p>Non calculée{servings.trim() ? "" : " : indiquez d'abord le nombre de portions"}.</p>
          )}
          <div className="ed-pub-actions">
            <button type="button" className="pbtn" disabled={phase === "applying"} onClick={() => setPhase("idle")}>
              Annuler
            </button>
            <button type="button" className="pbtn primary" disabled={phase === "applying"} onClick={apply}>
              {phase === "applying" ? "Enregistrement…" : "Appliquer"}
            </button>
          </div>
        </div>
      ) : null}
      {msg && <p className="ed-flash">{msg}</p>}
    </section>
  );
}
