"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** Pop-up « Enregistrer la recette ? » quand on clique sur un lien du site alors que des modifications ne sont pas enregistrées. */
export default function LeaveGuard({
  isDirty,
  onSave,
  mod = null,
  he = false,
  fresh = null,
  ai = null,
}: {
  isDirty: () => boolean;
  /** null : pas d'enregistrement proposé (modération) */
  onSave: (() => Promise<boolean>) | null;
  /** modérateur / admin : trois boutons « Publier / Brouillon / Continuer à modifier » */
  mod?: { publish: () => Promise<boolean>; draft: () => Promise<boolean>; draftHint?: string } | null;
  he?: boolean;
  /** nouvelle recette (admin) : brouillon / continuer / supprimer — jamais « Publier » */
  fresh?: { draft: () => Promise<boolean>; discard: () => Promise<void> } | null;
  /** recette en ligne modifiée (admin) : « Publier » lance d'abord l'IA, puis l'aperçu s'ouvre */
  ai?: { run: () => void; busy: boolean; msg: string } | null;
}) {
  const [started, setStarted] = useState(false);
  const sawBusy = useRef(false);
  const aiBusy = ai?.busy ?? false;
  const aiMsg = ai?.msg ?? "";
  useEffect(() => {
    if (!started) return;
    if (aiBusy) sawBusy.current = true;
    else if (sawBusy.current && !aiMsg) {
      sawBusy.current = false;
      setStarted(false);
      setTarget(null); // l'aperçu visiteur est ouvert : on laisse la main à l'éditeur
    }
  }, [started, aiBusy, aiMsg]);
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
  if (ai && started) {
    const failedAi = !aiBusy && !!aiMsg;
    return createPortal(
      <div className="lg-back" role="dialog" aria-modal="true" aria-label="L'IA travaille" dir="ltr">
        <div className="lg-modal">
          {failedAi ? (
            <>
              <h3 className="serif">Publication impossible</h3>
              <p className="lg-err">{aiMsg}</p>
              <div className="lg-actions">
                <button type="button" className="pbtn" onClick={() => { setStarted(false); sawBusy.current = false; setTarget(null); }}>
                  Fermer
                </button>
              </div>
            </>
          ) : (
            <>
              <h3 className="serif">L&apos;IA travaille…</h3>
              <p>Correction, traduction en hébreu et calcul de la nutrition de vos modifications. Cela peut prendre jusqu&apos;à une minute ; l&apos;aperçu s&apos;ouvrira ensuite pour que vous validiez avant de publier.</p>
              <div className="lg-spin" aria-hidden="true" />
            </>
          )}
        </div>
      </div>,
      document.body,
    );
  }
  const t = he
    ? { title: "לשמור את המתכון?", body: "יש שינויים שלא נשמרו.", save: "שמירה והמשך", leave: "יציאה בלי לשמור", stay: "להישאר", err: "השמירה נכשלה, נסו שוב." }
    : { title: "Enregistrer la recette ?", body: "Vous avez des modifications non enregistrées.", save: "Enregistrer et continuer", leave: "Quitter sans enregistrer", stay: "Rester sur la recette", err: "Enregistrement impossible, réessayez." };
  return createPortal(
    <div className="lg-back" role="dialog" aria-modal="true" aria-label={t.title} dir={he ? "rtl" : "ltr"}>
      <div className="lg-modal">
        <h3 className="serif">{t.title}</h3>
        <p>{t.body}</p>
        {failed && <p className="lg-err">{t.err}</p>}
        {fresh ? (
          <div className="lg-actions">
            <button
              type="button"
              className="pbtn primary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const ok = await fresh.draft().catch(() => false);
                setBusy(false);
                if (ok) go();
                else setFailed(true);
              }}
            >
              {busy ? "…" : "Enregistrer en brouillon"}
            </button>
            <button type="button" className="lg-stay" onClick={() => setTarget(null)} disabled={busy}>
              Continuer à modifier
            </button>
            <button
              type="button"
              className="lg-del"
              disabled={busy}
              onClick={async () => {
                if (!window.confirm("Supprimer cette recette en cours d'écriture ? Cette action est définitive.")) return;
                setBusy(true);
                await fresh.discard().catch(() => {});
                setBusy(false);
                go();
              }}
            >
              Supprimer
            </button>
          </div>
        ) : ai ? (
          <div className="lg-actions">
            <button
              type="button"
              className="pbtn primary"
              onClick={() => {
                sawBusy.current = false;
                setStarted(true);
                ai.run();
              }}
            >
              Publier sur le site
            </button>
            <button type="button" className="lg-stay" onClick={() => setTarget(null)}>
              Continuer à modifier
            </button>
          </div>
        ) : mod ? (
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
