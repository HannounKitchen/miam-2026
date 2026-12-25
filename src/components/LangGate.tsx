"use client";

import { useEffect, useState } from "react";
import { isBot } from "@/lib/bot";
import { useRouter } from "next/navigation";

/**
 * Première visite : fenêtre « Choisissez votre langue » (bilingue). La langue choisie est gardée (cookie + stockage local)
 * et s'applique à tout le site, visite guidée comprise. Aux visites suivantes, plus rien n'apparaît.
 */
export default function LangGate({ skip = false }: { skip?: boolean }) {
  const router = useRouter();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (skip || isBot()) return;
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
    } catch {}
    setShow(false);
    document.body.classList.remove("gate-on");
    router.refresh();
    window.dispatchEvent(new CustomEvent("hk:langchosen", { detail: l }));
  }

  if (!show) return null;
  return (
    <div className="gate-ov" role="dialog" aria-modal="true" aria-label="Langue / שפה">
      {/* Les polices hébraïques ne sont chargées d'office que sur les pages en hébreu : la fenêtre charge les siennes. */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@700&family=Heebo:wght@700&display=swap"
      />
      <div className="gate-card">
        <div className="gate-logo serif">
          Hannoun&apos;s <b>Kitchen</b>
        </div>
        <div className="gate-lang">
          <h2 className="gate-t">Première fois sur notre&nbsp;site&nbsp;?</h2>
          <p className="gate-s">Choisissez votre langue</p>
        </div>
        <div className="gate-sep" aria-hidden />
        <div className="gate-lang he" dir="rtl">
          <h2 className="gate-t">פעם ראשונה באתר&nbsp;שלנו?</h2>
          <p className="gate-s">בחרו את השפה שלכם</p>
        </div>
        <div className="gate-btns">
          <button type="button" onClick={() => choose("fr")}>
            <span className="gate-flag"><svg viewBox="0 0 3 2" width="44" height="29" aria-hidden>
              <rect width="3" height="2" fill="#fff" />
              <rect width="1" height="2" fill="#0055A4" />
              <rect x="2" width="1" height="2" fill="#EF4135" />
            </svg></span>
            <span className="gate-lbl">Français</span>
          </button>
          <button type="button" onClick={() => choose("he")}>
            <span className="gate-flag"><svg viewBox="0 0 220 160" width="44" height="32" aria-hidden>
              <rect width="220" height="160" fill="#fff" />
              <rect y="22" width="220" height="26" fill="#1e40af" />
              <rect y="112" width="220" height="26" fill="#1e40af" />
              <g fill="none" stroke="#1e40af" strokeWidth="8">
                <path d="M110 52 L134 94 L86 94 Z" />
                <path d="M110 108 L134 66 L86 66 Z" />
              </g>
            </svg></span>
            <span className="gate-lbl" dir="rtl">עברית</span>
          </button>
        </div>
      </div>
    </div>
  );
}
