import type { ReactNode } from "react";
import GlossTerm from "@/components/GlossTerm";
import { findTerms, type GlossEntry } from "@/lib/glossary";

/**
 * Découpe un texte en y entourant les mots du dictionnaire (bulle au toucher, partout).
 * `fresh` = entrées vues pour la première fois dans la recette (la petite ligne d'explication s'affiche alors sous l'étape).
 */
export function glossify(
  text: string,
  entries: GlossEntry[],
  lang: "fr" | "he",
  seen: Set<string>,
): { nodes: ReactNode; fresh: GlossEntry[] } {
  const hits = findTerms(text, entries, lang);
  if (!hits.length) return { nodes: text, fresh: [] };
  const nodes: ReactNode[] = [];
  const fresh: GlossEntry[] = [];
  let at = 0;
  hits.forEach((h, i) => {
    if (h.start < at) return;
    if (h.start > at) nodes.push(text.slice(at, h.start));
    const e = h.entry;
    const def = (lang === "he" && e.def_he) || e.def_fr;
    const title = (lang === "he" && e.term_he) || e.term_fr;
    nodes.push(
      <GlossTerm key={i} title={title} def={def}>
        {text.slice(h.start, h.end)}
      </GlossTerm>,
    );
    at = h.end;
    if (!seen.has(e.id)) {
      seen.add(e.id);
      fresh.push(e);
    }
  });
  if (at < text.length) nodes.push(text.slice(at));
  return { nodes, fresh };
}
