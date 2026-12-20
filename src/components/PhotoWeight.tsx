"use client";

import { useEffect, useState } from "react";

const fmt = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1).replace(".", ",")} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`);

/** Poids du fichier photo, affiché sous la photo (éditeur / modération).
 *  Photo déjà enregistrée : poids du fichier stocké (déjà compressé). Photo qu'on vient de choisir : poids d'origine,
 *  avant la compression automatique faite à l'enregistrement. */
export default function PhotoWeight({ src, he = false }: { src: string; he?: boolean }) {
  const [size, setSize] = useState<number | null>(null);
  const isNew = src.startsWith("blob:") || src.startsWith("data:");

  useEffect(() => {
    let off = false;
    setSize(null);
    fetch(src)
      .then((r) => r.blob())
      .then((b) => {
        if (!off) setSize(b.size);
      })
      .catch(() => {});
    return () => {
      off = true;
    };
  }, [src]);

  if (size === null) return null;
  const big = size > 600 * 1024;
  return (
    <div className={`ed-photo-wt${big ? " big" : ""}`} dir={he ? "rtl" : "ltr"}>
      {he ? "משקל התמונה" : "Poids de la photo"} : <b>{fmt(size)}</b>
      {isNew && <span> {he ? "(לפני דחיסה אוטומטית)" : "(avant compression automatique)"}</span>}
    </div>
  );
}
