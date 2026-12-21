"use client";

import { useLayoutEffect } from "react";

/** Aperçu admin affiché dans l'éditeur : sans bandeau ni pied de page, et dans la langue choisie (sens de lecture compris). */
export default function PreviewChrome({ lang }: { lang: "fr" | "he" }) {
  useLayoutEffect(() => {
    const h = document.documentElement;
    h.lang = lang;
    h.dir = lang === "he" ? "rtl" : "ltr";
    h.classList.add("embed");
    return () => h.classList.remove("embed");
  }, [lang]);
  return null;
}
