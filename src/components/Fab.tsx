"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Bouton flottant « Ajouter une recette » (masqué sur la page d'ajout elle-même). */
export default function Fab({ label }: { label: string }) {
  const pathname = usePathname();
  if (pathname === "/ajouter" || pathname?.startsWith("/ajouter/")) return null;
  return (
    <Link className="fab" href="/ajouter" title={label}>
      <span className="tip">{label}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </Link>
  );
}
