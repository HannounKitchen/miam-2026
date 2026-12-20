"use client";

/** Bouton qui lance la visite guidée (jamais lancée automatiquement). */
export default function TourButton({ label }: { label: string }) {
  return (
    <button type="button" className="tour-launch" onClick={() => window.dispatchEvent(new Event("hk:tour"))}>
      ✦ {label}
    </button>
  );
}
