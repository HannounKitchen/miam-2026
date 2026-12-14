"use client";

import { useEffect, useRef, useState } from "react";

/** Carrousel horizontal (défilement + puces de pagination). */
export default function Rail({ children }: { children: React.ReactNode }) {
  const railRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const r = railRef.current;
    if (!r) return;
    const calc = () => setPages(Math.max(1, Math.round(r.scrollWidth / r.clientWidth)));
    const onScroll = () => setActive(Math.round(Math.abs(r.scrollLeft) / r.clientWidth));
    calc();
    r.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", calc);
    return () => {
      r.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", calc);
    };
  }, []);

  const go = (i: number) => {
    const r = railRef.current;
    if (!r) return;
    const dir = r.dir === "rtl" || document.dir === "rtl" ? -1 : 1;
    r.scrollTo({ left: dir * i * r.clientWidth, behavior: "smooth" });
  };

  return (
    <>
      <div className="rail" ref={railRef}>
        {children}
      </div>
      {pages > 1 && (
        <div className="slider-dots">
          {Array.from({ length: pages }).map((_, i) => (
            <i
              key={i}
              className={i === Math.min(active, pages - 1) ? "on" : ""}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}
    </>
  );
}
