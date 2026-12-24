"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { langPath, stripHe } from "@/lib/langPath";
import type { Lang } from "@/lib/types";

/** Bascule FR / HE : écrit le cookie puis rafraîchit le rendu serveur. */
export default function LangToggle({ lang }: { lang: Lang }) {
  const router = useRouter();

  function setLang(l: Lang) {
    document.cookie = `hk_lang=${l};path=/;max-age=31536000;samesite=lax`;
    const path = window.location.pathname;
    const next = langPath(stripHe(path), l);
    // page publique : on change d'adresse (/he/…) ; ailleurs on rafraîchit sur place
    const leaving = next !== path;
    if (!leaving) router.refresh();
    const go = () => leaving && window.location.assign(next + window.location.search + window.location.hash);
    // compte connecté : la langue suit l'utilisateur sur ses autres appareils
    const sb = createClient();
    sb.auth
      .getSession()
      .then(({ data }) => (data.session ? sb.auth.updateUser({ data: { hk_lang: l } }) : null))
      .finally(go);
  }

  return (
    <div className="langtog">
      <button
        type="button"
        className={lang === "fr" ? "on" : ""}
        title="Français"
        aria-label="Français"
        aria-pressed={lang === "fr"}
        onClick={() => setLang("fr")}
      >
        <svg viewBox="0 0 3 2" width="24" height="16">
          <rect width="3" height="2" fill="#fff" />
          <rect width="1" height="2" fill="#0055A4" />
          <rect x="2" width="1" height="2" fill="#EF4135" />
        </svg>
      </button>
      <button
        type="button"
        className={lang === "he" ? "on" : ""}
        title="עברית"
        aria-label="עברית"
        aria-pressed={lang === "he"}
        onClick={() => setLang("he")}
      >
        <svg className="ilflag" viewBox="0 0 220 160" width="24" height="16">
          <rect width="220" height="160" fill="#fff" />
          <rect y="22" width="220" height="26" fill="#1e40af" />
          <rect y="112" width="220" height="26" fill="#1e40af" />
          <g fill="none" stroke="#1e40af" strokeWidth="8">
            <path d="M110 52 L134 94 L86 94 Z" />
            <path d="M110 108 L134 66 L86 66 Z" />
          </g>
        </svg>
      </button>
    </div>
  );
}
