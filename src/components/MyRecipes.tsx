"use client";

import { useMemo, useState } from "react";
import Link from "@/components/Link";
import Image from "next/image";

export type MyRecipeItem = {
  slug: string;
  href: string;
  title: string;
  meta: string; // temps / parts
  status: "published" | "private" | "pending" | "draft";
  cover?: string | null;
  views: number | null;
  grad: string;
};

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export default function MyRecipes({
  items,
  labels,
}: {
  items: MyRecipeItem[];
  labels: {
    all: string;
    published: string;
    drafts: string;
    search: string;
    empty: string;
    pub: string;
    draft: string;
    priv: string;
    pending: string;
  };
}) {
  const [tab, setTab] = useState<"all" | "published" | "draft">("all");
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const nq = norm(q.trim());
    return items.filter(
      (it) =>
        (tab === "all" || (tab === "published" ? it.status === "published" : it.status !== "published")) &&
        (nq === "" || norm(it.title).includes(nq)),
    );
  }, [items, tab, q]);

  const Eye = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

  return (
    <>
      <div className="perso-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <line x1="20" y1="20" x2="16.5" y2="16.5" />
        </svg>
        <input
          type="text"
          placeholder={labels.search}
          autoComplete="off"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="perso-tabs">
        <button className={`ptab${tab === "all" ? " active" : ""}`} onClick={() => setTab("all")}>
          {labels.all}
        </button>
        <button
          className={`ptab${tab === "published" ? " active" : ""}`}
          onClick={() => setTab("published")}
        >
          {labels.published}
        </button>
        <button className={`ptab${tab === "draft" ? " active" : ""}`} onClick={() => setTab("draft")}>
          {labels.drafts}
        </button>
      </div>

      {shown.length > 0 ? (
        <div className="grid perso-grid">
          {shown.map((it) => (
            <Link className="card" key={it.slug} href={it.href}>
              <div className={`ph ${it.grad}`}>
                {it.cover && (
                  <Image src={it.cover} alt={it.title} fill sizes="(max-width:760px) 45vw, 360px" style={{ objectFit: "cover" }} />
                )}
                <span className={`st${it.status === "published" ? "" : " draft"}`}>
                  {it.status === "published"
                    ? labels.pub
                    : it.status === "pending"
                      ? labels.pending
                      : it.status === "private"
                        ? labels.priv
                        : labels.draft}
                </span>
              </div>
              <div className="body">
                <h3 className="serif">{it.title}</h3>
                <div className="m">
                  {it.status === "published" && it.views != null && (
                    <>
                      <span className="views">
                        <Eye />
                        {it.views.toLocaleString("fr-FR")}
                      </span>
                      <span>·</span>
                    </>
                  )}
                  <span>{it.meta}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="empty" style={{ textAlign: "center", padding: "50px 0" }}>
          {labels.empty}
        </p>
      )}
    </>
  );
}
