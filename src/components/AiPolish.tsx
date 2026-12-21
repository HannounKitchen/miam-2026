"use client";

import { useState } from "react";
import type { PolishIn, PolishOut } from "@/lib/aiPolish";

type Phase = "idle" | "loading" | "preview";

const ERR: Record<string, string> = {
  "no-key": "La clé de l'IA n'est pas configurée sur le site.",
  forbidden: "Réservé aux administrateurs.",
  refusal: "L'IA a refusé de traiter cette recette. Réessayez ou corrigez à la main.",
  "too-long": "La recette est trop longue pour être traitée en une fois.",
  shape: "L'IA a renvoyé une recette de forme différente. Réessayez.",
  api: "L'IA n'a pas répondu. Réessayez dans un instant.",
  "bad-body": "Il faut au moins un titre pour lancer la correction.",
};

/** Carte de fin de recette (admin) : corrige le français, traduit en hébreu et calcule calories + protéines.
 *  Sans cette étape (à refaire après toute modification du texte), la publication est refusée par le serveur. */
export default function AiPolish({
  getInput,
  onApply,
  ready,
  servings,
}: {
  getInput: () => PolishIn;
  onApply: (out: PolishOut) => void;
  ready: boolean;
  servings: string;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [res, setRes] = useState<PolishOut | null>(null);
  const [msg, setMsg] = useState("");

  const run = async () => {
    setMsg("");
    const input = getInput();
    if (!input.title) {
      setMsg(ERR["bad-body"]);
      return;
    }
    setPhase("loading");
    try {
      const r = await fetch("/api/ai/polish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setMsg(ERR[(d as { error?: string })?.error ?? ""] ?? "Une erreur est survenue. Réessayez.");
        setPhase("idle");
        return;
      }
      setRes(d as PolishOut);
      setPhase("preview");
    } catch {
      setMsg(ERR.api);
      setPhase("idle");
    }
  };

  return (
    <section className="ed-card ed-ai" id="ed-ai">
      <h2 className="ed-ttl">
        Correction, hébreu et nutrition <small>(IA)</small>
      </h2>
      {phase !== "preview" ? (
        <>
          <p className="ed-ai-sub">
            Obligatoire avant de publier. Un seul clic : corrige les fautes (titre, ingrédients, étapes), traduit la recette en hébreu et calcule les calories et protéines par portion.
            Vous voyez le résumé avant d&apos;appliquer. À refaire si vous modifiez ensuite le texte.
          </p>
          {ready && phase === "idle" && <p className="ed-ai-ok">✓ Fait pour cette version du texte : vous pouvez publier.</p>}
          <button type="button" className="pbtn primary" disabled={phase === "loading"} onClick={run}>
            {phase === "loading" ? "L'IA travaille… (jusqu'à une minute)" : ready ? "Relancer" : "✦ Corriger, traduire et calculer"}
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
          <p className="ed-ai-sub">Titre, description, astuce, ingrédients et étapes traduits. Vous pourrez les retoucher ensuite dans l&apos;éditeur hébreu.</p>
          <h3>Nutrition par portion</h3>
          {res.calories != null && res.protein != null ? (
            <p>
              ≈ {res.calories} kcal · {res.protein} g de protéines
            </p>
          ) : (
            <p>Non calculée{servings.trim() ? "" : " : indiquez d'abord le nombre de portions"}.</p>
          )}
          <p className="ed-ai-sub">« Appliquer » met à jour le texte dans l&apos;éditeur ; rien n&apos;est enregistré tant que vous ne publiez ou n&apos;enregistrez pas.</p>
          <div className="ed-pub-actions">
            <button type="button" className="pbtn" onClick={() => setPhase("idle")}>
              Annuler
            </button>
            <button
              type="button"
              className="pbtn primary"
              onClick={() => {
                onApply(res);
                setPhase("idle");
              }}
            >
              Appliquer
            </button>
          </div>
        </div>
      ) : null}
      {msg && <p className="ed-flash">{msg}</p>}
    </section>
  );
}
