"use client";

import { useEffect, useRef, useState } from "react";

type Ratio = { k: string; r: number; fr: string; he: string };
export const COVER_RATIOS: Ratio[] = [
  { k: "43", r: 4 / 3, fr: "Paysage", he: "לרוחב" },
  { k: "11", r: 1, fr: "Carré", he: "ריבוע" },
  { k: "34", r: 3 / 4, fr: "Portrait", he: "לאורך" },
];
export const AVATAR_RATIOS: Ratio[] = [{ k: "11", r: 1, fr: "Carré", he: "ריבוע" }];

/** Recadrage avant validation : on déplace la photo au doigt (ou à la souris) et on zoome. */
export default function ImageCrop({
  file,
  ratios = COVER_RATIOS,
  round = false,
  keepWhole = true,
  he = false,
  onDone,
  onCancel,
}: {
  file: File;
  ratios?: Ratio[];
  round?: boolean;
  keepWhole?: boolean;
  he?: boolean;
  onDone: (f: File) => void;
  onCancel: () => void;
}) {
  const [url, setUrl] = useState("");
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [ratio, setRatio] = useState(ratios[0].r);
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [max, setMax] = useState(340);
  const imgRef = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    setMax(Math.min(340, window.innerWidth - 72));
    return () => URL.revokeObjectURL(u);
  }, [file]);

  // Cadre : tient dans un carré de « max » de côté
  const fw = ratio >= 1 ? max : max * ratio;
  const fh = ratio >= 1 ? max / ratio : max;
  const scale = nat ? Math.max(fw / nat.w, fh / nat.h) * zoom : 1;
  const iw = nat ? nat.w * scale : fw;
  const ih = nat ? nat.h * scale : fh;
  const clamp = (v: number, size: number, frame: number) => Math.min((size - frame) / 2, Math.max(-(size - frame) / 2, v));
  const x = clamp(off.x, iw, fw);
  const y = clamp(off.y, ih, fh);

  const apply = () => {
    const img = imgRef.current;
    if (!img || !nat) return;
    const sx = ((iw - fw) / 2 - x) / scale;
    const sy = ((ih - fh) / 2 - y) / scale;
    const sw = fw / scale;
    const sh = fh / scale;
    const k = Math.min(1, 1600 / Math.max(sw, sh));
    const c = document.createElement("canvas");
    c.width = Math.round(sw * k);
    c.height = Math.round(sh * k);
    const ctx = c.getContext("2d");
    if (!ctx) return onDone(file);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    c.toBlob((b) => onDone(b ? new File([b], "photo.jpg", { type: "image/jpeg" }) : file), "image/jpeg", 0.9);
  };

  return (
    <div className="lg-back crop-back" role="dialog" aria-modal="true">
      <div className="lg-modal crop-modal">
        <h3 className="serif">{he ? "חיתוך התמונה" : "Recadrer la photo"}</h3>
        <div
          className={round ? "crop-frame round" : "crop-frame"}
          style={{ width: fw, height: fh }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX - x, y: e.clientY - y };
          }}
          onPointerMove={(e) => drag.current && setOff({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y })}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          {url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={imgRef}
              src={url}
              alt=""
              draggable={false}
              onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
              style={{ width: iw, height: ih, left: (fw - iw) / 2 + x, top: (fh - ih) / 2 + y }}
            />
          )}
        </div>
        <input className="crop-zoom" type="range" min={1} max={4} step={0.01} value={zoom} aria-label="Zoom" onChange={(e) => setZoom(Number(e.target.value))} />
        {ratios.length > 1 && (
          <div className="crop-ratios">
            {ratios.map((o) => (
              <button key={o.k} type="button" className={ratio === o.r ? "chip active" : "chip"} onClick={() => setRatio(o.r)}>
                {he ? o.he : o.fr}
              </button>
            ))}
          </div>
        )}
        <div className="lg-actions">
          <button type="button" className="pbtn primary" disabled={!nat} onClick={apply}>
            {he ? "אישור" : "Valider"}
          </button>
          {keepWhole && (
            <button type="button" className="lg-stay" onClick={() => onDone(file)}>
              {he ? "להשאיר את התמונה כולה" : "Garder la photo entière"}
            </button>
          )}
          <button type="button" className="lg-stay" onClick={onCancel}>
            {he ? "ביטול" : "Annuler"}
          </button>
        </div>
      </div>
    </div>
  );
}
