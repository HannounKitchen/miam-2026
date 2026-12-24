"use client";

import { trackSearch } from "@/lib/trackSearch";
import { Fragment, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/types";
import { matchScore } from "@/lib/searchMatch";

type Item = { slug: string; fr: string; he: string | null; al?: string[] };

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const SearchSvg = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16.5" y2="16.5" />
  </svg>
);

/** Recherche instantanée de l'entête : ouvre un panneau avec clavier + résultats
 *  en direct, sans changer de page. « Recherche avancée » mène à /recherche. */
export default function HeaderSearch({
  lang,
  placeholder,
  advanced,
  enter,
  group,
  empty,
}: {
  lang: Lang;
  placeholder: string;
  advanced: string;
  enter: string;
  group: string;
  empty: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[] | null>(null);
  const [hl, setHl] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Charge l'index à la première ouverture
  useEffect(() => {
    if (open && items === null) {
      fetch("/api/search-index")
        .then((r) => r.json())
        .then((d: Item[]) => setItems(d))
        .catch(() => setItems([]));
    }
  }, [open, items]);

  // iOS n'ouvre le clavier que si le focus a lieu DANS le geste utilisateur
  const openPanel = () => {
    setOpen(true);
    inputRef.current?.focus();
  };

  // Bouton flottant de recherche
  useEffect(() => {
    const h = () => {
      setOpen(true);
      inputRef.current?.focus();
    };
    window.addEventListener("hk:search", h);
    return () => window.removeEventListener("hk:search", h);
  }, []);

  // Secours (desktop) : refocus une fois le panneau affiché
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Fermer au clic extérieur / Échap
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const nq = norm(q.trim());
  const qHe = /[\u0590-\u05FF]/.test(q); // recherche tapée en hébreu → titres en hébreu
  const results =
    nq.length === 0 || !items
      ? []
      : items
          .map((it) => ({ it, label: (lang === "he" || qHe) && it.he ? it.he : it.fr, score: matchScore(q, it.fr, it.he, ...(it.al ?? [])) }))
          .filter((r) => r.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 7);

  useEffect(() => {
    setHl(0);
  }, [q]);

  useEffect(() => {
    if (items) trackSearch(q, results.length);
  }, [q, items, results.length]);

  // Ferme le panneau ET retire le focus du champ → le clavier du téléphone se replie
  const dismiss = () => {
    inputRef.current?.blur();
    setOpen(false);
  };

  const goto = (slug: string) => {
    dismiss();
    setQ("");
    router.push(`/recettes/${slug}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHl((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHl((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[hl]) goto(results[hl].it.slug);
      else if (q.trim()) {
        dismiss();
        router.push(`/recherche?q=${encodeURIComponent(q.trim())}`);
      }
    }
  };

  // Surligne les mots qui correspondent à la recherche
  const highlight = (label: string) => {
    const qs = q.trim().split(/\s+/).filter((t) => t.length > 1);
    if (!qs.length) return label;
    return label.split(/(\s+)/).map((w, i) =>
      w.trim() && qs.some((t) => matchScore(t, w) > 0) ? <mark key={i}>{w}</mark> : <Fragment key={i}>{w}</Fragment>,
    );
  };

  return (
    <div className="qsearch" ref={wrapRef}>
      <button
        className="searchbtn"
        aria-label={placeholder}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openPanel())}
      >
        <SearchSvg />
        <span>{lang === "he" ? "חיפוש מתכון…" : "Rechercher…"}</span>
      </button>

      <div className={`qsearch-panel${open ? " open" : ""}`}>
        <div className="qfield">
          <SearchSvg />
          <input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            aria-label={placeholder}
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </div>

        <div className="qres">
          {nq.length > 0 && results.length > 0 && (
            <>
              <div className="qgroup">{group}</div>
              {results.map(({ it, label }, i) => (
                <div
                  key={it.slug}
                  className={`qitem${i === hl ? " hl" : ""}`}
                  onMouseEnter={() => setHl(i)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    goto(it.slug);
                  }}
                >
                  <span className="qic">
                    <SearchSvg />
                  </span>
                  <span>{highlight(label)}</span>
                </div>
              ))}
            </>
          )}
          {nq.length > 0 && results.length === 0 && items && (
            <div className="qempty">{empty}</div>
          )}
        </div>

        <div className="qfoot">
          <a className="adv" href="/recherche" onClick={dismiss}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="7" y1="12" x2="17" y2="12" />
              <line x1="10" y1="18" x2="14" y2="18" />
            </svg>
            {advanced}
          </a>
          <span>
            <kbd>{enter}</kbd>
          </span>
        </div>
      </div>
    </div>
  );
}
