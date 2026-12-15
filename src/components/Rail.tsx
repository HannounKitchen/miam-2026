"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Carrousel horizontal porté depuis la maquette.
 * - `drift`   : défilement doux et continu tout seul (ex. « À la une »).
 * - `autoplay`: avance d'une carte toutes les 4,5 s (ex. « Les plus appréciées »).
 * Dans les deux cas : glisser à la souris, défilement près des bords (ordi),
 * pause au survol / toucher, puces de pagination cliquables et synchronisées.
 */
export default function Rail({
  children,
  drift = false,
  autoplay = false,
}: {
  children: React.ReactNode;
  drift?: boolean;
  autoplay?: boolean;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const rtl = () =>
      rail.dir === "rtl" || document.documentElement.dir === "rtl";
    const pageCount = () =>
      Math.max(1, Math.round(rail.scrollWidth / rail.clientWidth));

    const recalc = () => setPages(pageCount());
    const onScroll = () =>
      setActive(Math.round(Math.abs(rail.scrollLeft) / rail.clientWidth));

    recalc();

    // --- état d'interaction ---
    let down = false,
      sx = 0,
      sl = 0,
      moved = 0,
      edgeV = 0,
      hover = false,
      touchPaused = false,
      pos = rail.scrollLeft,
      resumeT: ReturnType<typeof setTimeout>;

    const onMouseDown = (e: MouseEvent) => {
      down = true;
      sx = e.clientX;
      sl = rail.scrollLeft;
      moved = 0;
      rail.classList.add("dragging");
      e.preventDefault();
    };
    const onMouseMoveWin = (e: MouseEvent) => {
      if (!down) return;
      const dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      rail.scrollLeft = sl - dx;
    };
    const onMouseUp = () => {
      if (down) {
        down = false;
        rail.classList.remove("dragging");
      }
    };
    // défilement auto quand la souris approche d'un bord (ordi)
    const onMouseMoveRail = (e: MouseEvent) => {
      if (down) {
        edgeV = 0;
        return;
      }
      const r = rail.getBoundingClientRect();
      const zone = 80;
      const dl = e.clientX - r.left;
      const dr = r.right - e.clientX;
      if (dl < zone) edgeV = (-(zone - dl) / zone) * 9;
      else if (dr < zone) edgeV = ((zone - dr) / zone) * 9;
      else edgeV = 0;
    };
    const onEnter = () => (hover = true);
    const onLeave = () => {
      hover = false;
      edgeV = 0;
    };
    const onTouchStart = () => {
      touchPaused = true;
      clearTimeout(resumeT);
    };
    const onTouchEnd = () => {
      clearTimeout(resumeT);
      resumeT = setTimeout(() => (touchPaused = false), 3500);
    };
    // empêche le clic d'ouvrir une carte après un vrai glisser
    const onClickCapture = (e: MouseEvent) => {
      if (moved > 6) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    rail.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMoveWin);
    window.addEventListener("mouseup", onMouseUp);
    rail.addEventListener("mousemove", onMouseMoveRail);
    rail.addEventListener("mouseenter", onEnter);
    rail.addEventListener("mouseleave", onLeave);
    rail.addEventListener("touchstart", onTouchStart, { passive: true });
    rail.addEventListener("touchend", onTouchEnd, { passive: true });
    rail.addEventListener("click", onClickCapture, true);
    rail.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", recalc);

    // --- boucle d'animation (drift + bords) ---
    let raf = 0;
    const loop = () => {
      if (!down) {
        if (edgeV) {
          rail.style.scrollSnapType = "none";
          rail.scrollLeft += edgeV;
          pos = rail.scrollLeft;
        } else if (drift && !touchPaused && !hover) {
          rail.style.scrollSnapType = "none";
          const max = rail.scrollWidth - rail.clientWidth;
          const dir = rtl() ? -1 : 1;
          pos += 0.45 * dir;
          if (dir > 0 && pos >= max - 1) pos = 0;
          if (dir < 0 && pos <= -(max - 1)) pos = 0;
          rail.scrollLeft = pos;
        } else {
          rail.style.scrollSnapType = "";
          pos = rail.scrollLeft;
        }
      } else {
        pos = rail.scrollLeft;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // --- lecture auto (pas d'une carte) ---
    let auto: ReturnType<typeof setInterval> | undefined;
    if (autoplay) {
      auto = setInterval(() => {
        if (hover || down || touchPaused) return;
        const first = rail.querySelector<HTMLElement>(":scope > *");
        const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
        const step = first
          ? Math.round(first.getBoundingClientRect().width + gap)
          : rail.clientWidth;
        const max = rail.scrollWidth - rail.clientWidth - 4;
        const dir = rtl() ? -1 : 1;
        if (Math.abs(rail.scrollLeft) >= max - 2)
          rail.scrollTo({ left: 0, behavior: "smooth" });
        else rail.scrollBy({ left: step * dir, behavior: "smooth" });
      }, 4500);
    }

    return () => {
      cancelAnimationFrame(raf);
      if (auto) clearInterval(auto);
      clearTimeout(resumeT);
      rail.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMoveWin);
      window.removeEventListener("mouseup", onMouseUp);
      rail.removeEventListener("mousemove", onMouseMoveRail);
      rail.removeEventListener("mouseenter", onEnter);
      rail.removeEventListener("mouseleave", onLeave);
      rail.removeEventListener("touchstart", onTouchStart);
      rail.removeEventListener("touchend", onTouchEnd);
      rail.removeEventListener("click", onClickCapture, true);
      rail.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", recalc);
    };
  }, [drift, autoplay]);

  const go = (i: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const dir =
      rail.dir === "rtl" || document.documentElement.dir === "rtl" ? -1 : 1;
    rail.scrollTo({ left: dir * i * rail.clientWidth, behavior: "smooth" });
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
