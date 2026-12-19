"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Carrousel horizontal animé en `transform` (sous-pixel, GPU) → défilement
 * parfaitement fluide, sans l'effet saccadé du `scrollLeft` (qui s'arrondit au
 * pixel sur les écrans non-rétina).
 * - `drift`    : défilement doux et continu tout seul (ex. « À la une », recos).
 * - `autoplay` : avance d'une carte toutes les 4,5 s (ex. « Les plus appréciées »).
 * Toujours : glisser (souris + tactile), défilement près des bords (ordi),
 * pause au survol / toucher, puces de pagination.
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
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const maxRef = useRef(0);
  const [pages, setPages] = useState(1);
  const [active, setActive] = useState(0);

  const EASE = "transform .55s cubic-bezier(.22,.61,.36,1)";

  useEffect(() => {
    const view = viewRef.current;
    const track = trackRef.current;
    if (!view || !track) return;

    const rtl = () => document.documentElement.dir === "rtl";
    const clamp = (v: number) => Math.max(0, Math.min(maxRef.current, v));
    const apply = () => {
      const s = rtl() ? 1 : -1;
      track.style.transform = `translate3d(${s * offsetRef.current}px,0,0)`;
    };
    const measure = () => {
      maxRef.current = Math.max(0, track.scrollWidth - view.clientWidth);
      setPages(Math.max(1, Math.round(track.scrollWidth / view.clientWidth)));
      offsetRef.current = clamp(offsetRef.current);
      apply();
    };
    const syncActive = () => {
      const p = view.clientWidth ? Math.round(offsetRef.current / view.clientWidth) : 0;
      setActive((a) => (a === p ? a : p));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);

    let down = false,
      moved = 0,
      startX = 0,
      startOffset = 0,
      lastX = 0,
      lastT = 0,
      vel = 0, // px/ms, positif = doigt vers la droite
      hover = false,
      touchPaused = false,
      edgeV = 0;
    let resumeT: ReturnType<typeof setTimeout>;
    const noTrans = () => (track.style.transition = "none");

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      down = true;
      moved = 0;
      startX = e.clientX;
      startOffset = offsetRef.current;
      lastX = e.clientX;
      lastT = performance.now();
      vel = 0;
      noTrans();
      view.classList.add("dragging");
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const now = performance.now();
      if (now > lastT) {
        const v = (e.clientX - lastX) / (now - lastT);
        vel = vel * 0.6 + v * 0.4; // lissage
      }
      lastX = e.clientX;
      lastT = now;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      const s = rtl() ? -1 : 1;
      offsetRef.current = clamp(startOffset - s * dx);
      apply();
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      view.classList.remove("dragging");
      // Élan + aimantation : un petit coup de doigt suffit pour passer à la carte suivante
      if (moved > 6) {
        const first = track.firstElementChild as HTMLElement | null;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        const step = first ? first.getBoundingClientRect().width + gap : view.clientWidth;
        const s = rtl() ? -1 : 1;
        const flick = performance.now() - lastT < 120 ? vel : 0; // l'élan compte si le doigt bougeait encore
        let target = offsetRef.current - s * flick * 260; // projection ~260 ms d'inertie
        const from = startOffset;
        if (Math.abs(flick) > 0.25) {
          // un vrai coup de doigt avance d'au moins une carte
          const dir = -s * Math.sign(flick);
          const min = from + dir * step * 0.999;
          target = dir > 0 ? Math.max(target, min) : Math.min(target, min);
        }
        let snapped = clamp(Math.round(target / step) * step);
        if (snapped > maxRef.current - step * 0.35) snapped = maxRef.current;
        track.style.transition = "transform .42s cubic-bezier(.22,.8,.3,1)";
        offsetRef.current = snapped;
        apply();
      }
      syncActive();
    };
    const onClickCap = (e: MouseEvent) => {
      if (moved > 6) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onEnter = () => (hover = true);
    const onLeave = () => {
      hover = false;
      edgeV = 0;
    };
    const onHoverMove = (e: PointerEvent) => {
      if (down || e.pointerType !== "mouse") {
        edgeV = 0;
        return;
      }
      const r = view.getBoundingClientRect();
      const zone = 80;
      const dl = e.clientX - r.left;
      const dr = r.right - e.clientX;
      if (dl < zone) edgeV = (-(zone - dl) / zone) * 7;
      else if (dr < zone) edgeV = ((zone - dr) / zone) * 7;
      else edgeV = 0;
    };
    const onTouchStart = () => {
      touchPaused = true;
      clearTimeout(resumeT);
    };
    const onTouchEnd = () => {
      clearTimeout(resumeT);
      resumeT = setTimeout(() => (touchPaused = false), 3500);
    };

    view.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    view.addEventListener("click", onClickCap, true);
    view.addEventListener("pointerenter", onEnter);
    view.addEventListener("pointerleave", onLeave);
    view.addEventListener("pointermove", onHoverMove);
    view.addEventListener("touchstart", onTouchStart, { passive: true });
    view.addEventListener("touchend", onTouchEnd, { passive: true });

    let raf = 0;
    const loop = () => {
      if (!down) {
        if (edgeV) {
          noTrans();
          offsetRef.current = clamp(offsetRef.current + edgeV);
          apply();
          syncActive();
        } else if (drift && !hover && !touchPaused && maxRef.current > 1) {
          noTrans();
          let o = offsetRef.current + 0.5;
          if (o >= maxRef.current - 0.5) o = 0;
          offsetRef.current = o;
          apply();
          syncActive();
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    let auto: ReturnType<typeof setInterval> | undefined;
    if (autoplay) {
      auto = setInterval(() => {
        if (hover || down || touchPaused) return;
        const first = track.firstElementChild as HTMLElement | null;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        const step = first ? Math.round(first.getBoundingClientRect().width + gap) : view.clientWidth;
        track.style.transition = EASE;
        offsetRef.current =
          offsetRef.current >= maxRef.current - 2 ? 0 : clamp(offsetRef.current + step);
        apply();
        syncActive();
      }, 4500);
    }

    return () => {
      cancelAnimationFrame(raf);
      if (auto) clearInterval(auto);
      clearTimeout(resumeT);
      ro.disconnect();
      view.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      view.removeEventListener("click", onClickCap, true);
      view.removeEventListener("pointerenter", onEnter);
      view.removeEventListener("pointerleave", onLeave);
      view.removeEventListener("pointermove", onHoverMove);
      view.removeEventListener("touchstart", onTouchStart);
      view.removeEventListener("touchend", onTouchEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drift, autoplay]);

  const go = (i: number) => {
    const view = viewRef.current;
    const track = trackRef.current;
    if (!view || !track) return;
    track.style.transition = EASE;
    offsetRef.current = Math.max(0, Math.min(maxRef.current, i * view.clientWidth));
    const s = document.documentElement.dir === "rtl" ? 1 : -1;
    track.style.transform = `translate3d(${s * offsetRef.current}px,0,0)`;
    setActive(i);
  };

  return (
    <>
      <div className="rail" ref={viewRef}>
        <div className="rail-track" ref={trackRef}>
          {children}
        </div>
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
