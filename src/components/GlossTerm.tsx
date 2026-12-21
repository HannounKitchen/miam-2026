"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** Mot du dictionnaire : souligné en pointillés, une petite bulle d'explication s'ouvre au toucher (ou au clic). */
export default function GlossTerm({ children, title, def }: { children: React.ReactNode; title: string; def: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  // Garde la bulle dans l'écran
  useLayoutEffect(() => {
    const b = bubble.current;
    if (!open || !b) return;
    b.style.transform = "";
    const r = b.getBoundingClientRect();
    const w = window.innerWidth;
    let dx = 0;
    if (r.right > w - 12) dx = w - 12 - r.right;
    if (r.left + dx < 12) dx = 12 - r.left;
    if (dx) b.style.transform = `translateX(${dx}px)`;
  }, [open]);

  return (
    <span className="gl" ref={wrap}>
      <button type="button" className="gl-term" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {children}
      </button>
      {open && (
        <span role="tooltip" className="gl-bubble" ref={bubble}>
          <b>{title}</b> {def}
        </span>
      )}
    </span>
  );
}
