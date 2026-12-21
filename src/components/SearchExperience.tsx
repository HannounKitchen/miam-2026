"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { trackSearch } from "@/lib/trackSearch";
import Link from "next/link";
import Image from "next/image";
import FavStar from "@/components/FavStar";
import type { SearchItem, SearchChip } from "@/lib/recipes";
import type { Lang } from "@/lib/types";
import { matchScore } from "@/lib/searchMatch";

type Labels = {
  placeholder: string;
  filter: string;
  all: string;
  quick: string;
  easy: string;
  holiday: string;
  sort: string;
  recipes: string;
  empty: string;
  featured: string;
  addFav: string;
};

function fmtTime(min: number | null, he: boolean): string {
  if (!min || min <= 0) return "";
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h && m) return `${h} h ${m.toString().padStart(2, "0")}`;
  if (h) return `${h} h`;
  return he ? `${m} דק׳` : `${m} min`;
}
function diffLabel(d: SearchItem["difficulty"], he: boolean): string {
  if (!d) return "";
  const map: Record<string, [string, string]> = {
    facile: ["Facile", "קל"],
    moyen: ["Moyen", "בינוני"],
    difficile: ["Difficile", "קשה"],
  };
  const e = map[d];
  return e ? (he ? e[1] : e[0]) : "";
}

const FALLBACKS = ["a", "b", "c", "d", "e", "f"];

type Filter = { kind: "all" } | { kind: "cat"; slug: string } | { kind: "quick" } | { kind: "easy" } | { kind: "holiday" };

export default function SearchExperience({
  items,
  chips,
  lang,
  labels,
  initialQuery = "",
}: {
  items: SearchItem[];
  chips: SearchChip[];
  lang: Lang;
  labels: Labels;
  initialQuery?: string;
}) {
  const he = lang === "he";
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<Filter>({ kind: "all" });

  const results = useMemo(() => {
    const q = query.trim();
    const scores = new Map<string, number>();
    const list = items.filter((it) => {
      if (q) {
        const sc = matchScore(q, it.title_fr, it.title_he, ...(it.aliases ?? []));
        if (!sc) return false;
        scores.set(it.id, sc);
      }
      switch (filter.kind) {
        case "cat":
          return it.cats.includes(filter.slug);
        case "quick":
          return it.total_min != null && it.total_min <= 30;
        case "easy":
          return it.difficulty === "facile";
        case "holiday":
          return it.holiday;
        default:
          return true;
      }
    });
    return q ? list.sort((a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0)) : list;
  }, [items, query, filter]);

  useEffect(() => {
    trackSearch(query, results.length);
  }, [query, results.length]);

  const isActive = (f: Filter) =>
    f.kind === filter.kind && (f.kind !== "cat" || (filter.kind === "cat" && f.slug === filter.slug));

  return (
    <>
      <div className="bigsearch">
        <div className="field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><line x1="20" y1="20" x2="16.5" y2="16.5" /></svg>
          <input
            type="text"
            value={query}
            autoFocus
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.placeholder}
            aria-label={labels.placeholder}
          />
          {query && (
            <button className="clear show" aria-label="×" onClick={() => setQuery("")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg>
            </button>
          )}
        </div>

        <div className="filters">
          <span className="flabel">{labels.filter}</span>
          <button className={`chip${isActive({ kind: "all" }) ? " active" : ""}`} onClick={() => setFilter({ kind: "all" })}>
            {labels.all}
          </button>
          {chips.map((c) => (
            <button
              key={c.slug}
              className={`chip${isActive({ kind: "cat", slug: c.slug }) ? " active" : ""}`}
              onClick={() => setFilter({ kind: "cat", slug: c.slug })}
            >
              {he ? c.label_he || c.label_fr : c.label_fr}
            </button>
          ))}
          <button className={`chip${isActive({ kind: "quick" }) ? " active" : ""}`} onClick={() => setFilter({ kind: "quick" })}>
            ⏱ {labels.quick}
          </button>
          <button className={`chip${isActive({ kind: "easy" }) ? " active" : ""}`} onClick={() => setFilter({ kind: "easy" })}>
            {labels.easy}
          </button>
          <button className={`chip${isActive({ kind: "holiday" }) ? " active" : ""}`} onClick={() => setFilter({ kind: "holiday" })}>
            {labels.holiday}
          </button>
        </div>
      </div>

      <div className="resbar">
        <b>
          {results.length} {labels.recipes}
          {query && ` · « ${query} »`}
        </b>
        <span className="sort">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M6 12h12M10 18h4" /></svg>
          {labels.sort}
        </span>
      </div>

      {results.length === 0 ? (
        <p className="empty">{labels.empty}</p>
      ) : (
        <div className="grid">
          {results.map((it, i) => {
            const title = he || /[\u0590-\u05FF]/.test(query) ? it.title_he || it.title_fr : it.title_fr;
            const meta = [fmtTime(it.total_min, he), diffLabel(it.difficulty, he)].filter(Boolean);
            return (
              <Link className="card" key={it.id} href={`/recettes/${it.slug}`}>
                <div className={`ph ${FALLBACKS[i % FALLBACKS.length]}`}>
                  {it.cover_image && (
                    <Image src={it.cover_image} alt={title} fill sizes="(max-width:760px) 45vw, 360px" style={{ objectFit: "cover" }} />
                  )}
                  {it.is_featured && <span className="badge">{labels.featured}</span>}
                  <FavStar recipeId={it.id} label={labels.addFav} />
                </div>
                <div className="body">
                  <h3 className="serif">{title}</h3>
                  <div className="m">
                    {meta.map((part, j) => (
                      <Fragment key={j}>
                        {j > 0 && <span aria-hidden>·</span>}
                        <span>{part}</span>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
