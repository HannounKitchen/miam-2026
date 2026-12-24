"use client";

import { usePathname } from "next/navigation";
import { stripHe } from "@/lib/langPath";

/** Bouton flottant de recherche : ouvre le champ de l'entête, clavier compris
 *  (l'événement est synchrone, donc iOS accepte d'ouvrir le clavier). */
export default function Fab({ label }: { label: string }) {
  const pathname = stripHe(usePathname() ?? "/");
  if (pathname?.startsWith("/ajouter") || pathname?.startsWith("/modifier")) return null;
  return (
    <button type="button" className="fab" title={label} aria-label={label} onClick={() => window.dispatchEvent(new Event("hk:search"))}>
      <span className="tip">{label}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <circle cx="11" cy="11" r="7" />
        <line x1="20" y1="20" x2="16.5" y2="16.5" />
      </svg>
    </button>
  );
}
