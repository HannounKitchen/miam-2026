"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { trackSearch } from "@/lib/trackSearch";
import Link from "@/components/Link";
import Image from "next/image";
import FavStar from "@/components/FavStar";
import type { SearchItem, SearchChip } from "@/lib/recipes";
import type { Lang } from "@/lib/types";
import { matchScore } from "@/lib/searchMatch";

type Labels = {
  placeholder: string;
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

type Group = "course" | "time" | "diff" | "holiday" | "origin";
type Picked = Record<Group, string[]>;
const NONE: Picked = { course: [], time: [], diff: [], holiday: [], origin: [] };
const GROUPS: { key: Group; fr: string; he: string }[] = [
  { key: "course", fr: "Type de plat", he: "סוג מנה" },
  { key: "time", fr: "Temps total", he: "זמן כולל" },
  { key: "diff", fr: "Difficulté", he: "רמת קושי" },
  { key: "holiday", fr: "Fête", he: "חג" },
  { key: "origin", fr: "Cuisine", he: "מטבח" },
];
const FIXED: Partial<Record<Group, { v: string; fr: string; he: string }[]>> = {
  time: [
    { v: "30", fr: "≤ 30 min", he: "עד 30 דק׳" },
    { v: "60", fr: "≤ 1 h", he: "עד שעה" },
    { v: "120", fr: "≤ 2 h", he: "עד שעתיים" },
  ],
  diff: [
    { v: "facile", fr: "Facile", he: "קל" },
    { v: "moyen", fr: "Moyen", he: "בינוני" },
    { v: "difficile", fr: "Difficile", he: "קשה" },
  ],
};

/** Dans un même groupe : « ou » ; entre les groupes : « et ». */
function fits(it: SearchItem, p: Picked): boolean {
  const any = (l: string[]) => !l.length || l.some((v) => it.cats.includes(v));
  if (!any(p.course) || !any(p.holiday) || !any(p.origin)) return false;
  if (p.time.length && !(it.total_min != null && it.total_min <= Math.max(...p.time.map(Number)))) return false;
  return !p.diff.length || (!!it.difficulty && p.diff.includes(it.difficulty));
}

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
  const [picked, setPicked] = useState<Picked>(NONE);
  const count = Object.values(picked).reduce((n, l) => n + l.length, 0);
  const toggle = (g: Group, v: string) =>
    setPicked((p) => ({ ...p, [g]: p[g].includes(v) ? p[g].filter((x) => x !== v) : g === "time" ? [v] : [...p[g], v] }));
  const options = (g: Group) =>
    FIXED[g]?.map((o) => ({ v: o.v, label: he ? o.he : o.fr })) ??
    chips.filter((c) => c.type === g).map((c) => ({ v: c.slug, label: (he && c.label_he) || c.label_fr }));

  const results = useMemo(() => {
    const q = query.trim();
    const scores = new Map<string, number>();
    const list = items.filter((it) => {
      if (q) {
        const sc = matchScore(q, it.title_fr, it.title_he, ...(it.aliases ?? []));
        if (!sc) return false;
        scores.set(it.id, sc);
      }
      return fits(it, picked);
    });
    return q ? list.sort((a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0)) : list;
  }, [items, query, picked]);

  useEffect(() => {
    trackSearch(query, results.length);
  }, [query, results.length]);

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

        <div className="fgroups">
          {GROUPS.map((g) => {
            const opts = options(g.key);
            if (!opts.length) return null;
            return (
              <div className="fgroup" key={g.key}>
                <span className="flabel">{he ? g.he : g.fr}</span>
                <div className="fchips">
                  {opts.map((o) => {
                    const on = picked[g.key].includes(o.v);
                    return (
                      <button key={o.v} type="button" className={`chip${on ? " active" : ""}`} aria-pressed={on} onClick={() => toggle(g.key, o.v)}>
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="resbar">
        <b>
          {results.length} {labels.recipes}
          {query && ` · « ${query} »`}
        </b>
        {count > 0 && (
          <button type="button" className="fclear" onClick={() => setPicked(NONE)}>
            {he ? `ניקוי הסינון (${count})` : `Effacer les filtres (${count})`}
          </button>
        )}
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
