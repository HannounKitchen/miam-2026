"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** Pop-up « Enregistrer la recette ? » quand on clique sur un lien du site alors que des modifications ne sont pas enregistrées. */
export default function LeaveGuard({
  isDirty,
  onSave,
  mod = null,
  he = false,
}: {
  isDirty: () => boolean;
  /** null : pas d'enregistrement proposé (modération) */
  onSave: (() => Promise<boolean>) | null;
  /** modérateur / admin : trois boutons « Publier / Brouillon / Continuer à modifier » */
  mod?: { publish: () => Promise<boolean>; draft: () => Promise<boolean>; draftHint?: string } | null;
  he?: boolean;
}) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const bypass = useRef(false);
  const dirtyRef = useRef(isDirty);
  dirtyRef.current = isDirty;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (bypass.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const el = (e.target as HTMLElement | null)?.closest("a") as HTMLAnchorElement | null;
      if (!el || el.closest("form, .lg-modal, .ed-undo") || el.target === "_blank") return;
      const href = el.getAttribute("href");
      if (href && (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:"))) return;
      if (!dirtyRef.current()) return;
      e.preventDefault();
      e.stopPropagation();
      setFailed(false);
      setTarget(el);
    };
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current()) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, []);

  const go = () => {
    const el = target;
    setTarget(null);
    if (!el) return;
    bypass.current = true;
    el.click();
    setTimeout(() => (bypass.current = false), 300);
  };

  if (!target) return null;
  const t = he
    ? { title: "לשמור את המתכון?", body: "יש שינויים שלא נשמרו.", save: "שמירה והמשך", leave: "יציאה בלי לשמור", stay: "להישאר", err: "השמירה נכשלה, נסו שוב." }
    : { title: "Enregistrer la recette ?", body: "Vous avez des modifications non enregistrées.", save: "Enregistrer et continuer", leave: "Quitter sans enregistrer", stay: "Rester sur la recette", err: "Enregistrement impossible, réessayez." };
  return createPortal(
    <div className="lg-back" role="dialog" aria-modal="true" aria-label={t.title} dir={he ? "rtl" : "ltr"}>
      <div className="lg-modal">
        <h3 className="serif">{t.title}</h3>
        <p>{t.body}</p>
        {failed && <p className="lg-err">{t.err}</p>}
        {mod ? (
          <div className="lg-actions">
            <button
              type="button"
              className="pbtn primary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const ok = await mod.publish().catch(() => false);
                setBusy(false);
                if (ok) go();
                else setFailed(true);
              }}
            >
              {busy ? "…" : "Publier sur le site"}
            </button>
            <button
              type="button"
              className="pbtn"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const ok = await mod.draft().catch(() => false);
                setBusy(false);
                if (ok) go();
                else setFailed(true);
              }}
            >
              Enregistrer en brouillon
            </button>
            {mod.draftHint && <small className="lg-hint">{mod.draftHint}</small>}
            <button type="button" className="lg-stay" onClick={() => setTarget(null)} disabled={busy}>
              Continuer à modifier
            </button>
          </div>
        ) : (
        <div className="lg-actions">
          {onSave && (
            <button
              type="button"
              className="pbtn primary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const ok = await onSave().catch(() => false);
                setBusy(false);
                if (ok) go();
                else setFailed(true);
              }}
            >
              {t.save}
            </button>
          )}
          <button type="button" className="pbtn" onClick={go} disabled={busy}>
            {t.leave}
          </button>
          <button type="button" className="lg-stay" onClick={() => setTarget(null)} disabled={busy}>
            {t.stay}
          </button>
        </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
