"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Première visite : fenêtre « Choisissez votre langue » (bilingue). La langue choisie est gardée (cookie + stockage local)
 * et s'applique à tout le site, visite guidée comprise. Aux visites suivantes, plus rien n'apparaît.
 */
export default function LangGate({ skip = false }: { skip?: boolean }) {
  const router = useRouter();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (skip) return;
    const hasCookie = /(?:^|; )hk_lang=(fr|he)/.test(document.cookie);
    if (hasCookie) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("hk_lang");
    } catch {}
    if (saved === "fr" || saved === "he") {
      // le cookie a été effacé (Safari…) : on retrouve le choix d'origine
      document.cookie = `hk_lang=${saved};path=/;max-age=31536000;samesite=lax`;
      router.refresh();
      return;
    }
    setShow(true);
    document.body.classList.add("gate-on");
    return () => document.body.classList.remove("gate-on");
  }, [skip, router]);

  function choose(l: "fr" | "he") {
    document.cookie = `hk_lang=${l};path=/;max-age=31536000;samesite=lax`;
    try {
      localStorage.setItem("hk_lang", l);
      // la bannière « écran d'accueil » n'arrive pas en même temps : prochaine proposition dans 7 jours
      localStorage.setItem("hk_a2hs_dismissed", String(Date.now()));
    } catch {}
    setShow(false);
    document.body.classList.remove("gate-on");
    router.refresh();
    window.dispatchEvent(new CustomEvent("hk:langchosen", { detail: l }));
  }

  if (!show) return null;
  return (
    <div className="gate-ov" role="dialog" aria-modal="true" aria-label="Langue / שפה">
      <div className="gate-card">
        <div className="gate-logo serif">
          Hannoun&apos;s <b>Kitchen</b>
        </div>
        <h2 className="gate-t">Première fois sur notre site ?</h2>
        <p className="gate-s">Choisissez votre langue</p>
        <h2 className="gate-t he" dir="rtl">פעם ראשונה באתר שלנו?</h2>
        <p className="gate-s he" dir="rtl">בחרו את השפה שלכם</p>
        <div className="gate-btns">
          <button type="button" onClick={() => choose("fr")}>
            <svg viewBox="0 0 3 2" width="42" height="28" aria-hidden>
              <rect width="3" height="2" fill="#fff" />
              <rect width="1" height="2" fill="#0055A4" />
              <rect x="2" width="1" height="2" fill="#EF4135" />
            </svg>
            <span>Français</span>
          </button>
          <button type="button" onClick={() => choose("he")}>
            <svg viewBox="0 0 220 160" width="42" height="31" aria-hidden>
              <rect width="220" height="160" fill="#fff" />
              <rect y="22" width="220" height="26" fill="#1e40af" />
              <rect y="112" width="220" height="26" fill="#1e40af" />
              <g fill="none" stroke="#1e40af" strokeWidth="8">
                <path d="M110 52 L134 94 L86 94 Z" />
                <path d="M110 108 L134 66 L86 66 Z" />
              </g>
            </svg>
            <span dir="rtl">עברית</span>
          </button>
        </div>
      </div>
    </div>
  );
}
