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
}: {
  slug: string;
  nonce: number;
  corrections: string[];
  busy: boolean;
  publishLabel: string;
  onBack: () => void;
  onPublish: () => void;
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
        <button type="button" className="pbtn" disabled={busy} onClick={onBack}>
          ← Revenir à la modification
        </button>
        <button type="button" className="pbtn primary" disabled={busy} onClick={onPublish}>
          {busy ? "Publication…" : publishLabel}
        </button>
      </div>
    </div>,
    document.body,
  );
}
