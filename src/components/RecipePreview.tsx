"use client";

import { useState } from "react";
import { createPortal } from "react-dom";

/** Aperçu plein écran de la recette « comme un visiteur la verra » (français / hébreu), avec deux boutons qui suivent le défilement. */
export default function RecipePreview({
  slug,
  nonce,
  corrections,
  busy,
  publishLabel,
  onBack,
  onPublish,
  onDraft,
}: {
  slug: string;
  nonce: number;
  corrections: string[];
  busy: boolean;
  publishLabel: string;
  onBack: () => void;
  onPublish: () => void;
  onDraft: (() => void) | null;
}) {
  const [lang, setLang] = useState<"fr" | "he">("fr");
  const [showCorr, setShowCorr] = useState(false);

  return createPortal(
    <div className="rp" role="dialog" aria-label="Aperçu de la recette">
      <div className="rp-bar">
        <span className="rp-badge">👁 Aperçu — recette non publiée</span>
        <div className="rp-lang" role="group" aria-label="Langue de l'aperçu">
          <button type="button" className={lang === "fr" ? "on" : undefined} onClick={() => setLang("fr")}>
            Français
          </button>
          <button type="button" className={lang === "he" ? "on" : undefined} onClick={() => setLang("he")}>
            עברית
          </button>
        </div>
        <button type="button" className="rp-corr" onClick={() => setShowCorr((v) => !v)} aria-expanded={showCorr}>
          Corrections ({corrections.length})
        </button>
      </div>
      {showCorr && (
        <div className="rp-corrlist">
          {corrections.length ? (
            <ul>
              {corrections.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          ) : (
            <p>Aucune faute détectée.</p>
          )}
        </div>
      )}
      <iframe className="rp-frame" key={`${lang}-${nonce}`} title="Aperçu" src={`/recettes/${slug}?preview=1&lang=${lang}&t=${nonce}`} />
      <div className="rp-foot">
        <div className="rp-btns">
          <button type="button" className="rp-btn back" disabled={busy} onClick={onBack}>
            <span aria-hidden="true">←</span>
            <span className="long">Revenir à la modification</span>
            <span className="short">Modifier</span>
          </button>
          <button type="button" className="rp-btn go" disabled={busy} onClick={onPublish}>
            {busy ? "Publication…" : publishLabel}
          </button>
        </div>
        {onDraft && (
          <button type="button" className="rp-draft" disabled={busy} onClick={onDraft}>
            Enregistrer en brouillon
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
