"use client";

import { useState } from "react";

/** Étoile favori sur les cartes (visuel, comme la maquette).
 *  La persistance réelle viendra avec les comptes (phase connexion). */
export default function FavStar({ label }: { label: string }) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      className={on ? "fav on" : "fav"}
      title={label}
      aria-label={label}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setOn((v) => !v);
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M12 3l2.7 5.8 6.3.8-4.7 4.3 1.3 6.3L12 17.8 6.1 20.6l1.3-6.3L2.7 9.6l6.3-.8z" />
      </svg>
    </button>
  );
}
