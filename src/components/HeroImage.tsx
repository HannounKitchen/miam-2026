"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/** Image principale de la recette : apparaît en fondu une fois chargée,
 *  par-dessus le dégradé de la figure, pour éviter le « saut » au clic.
 *  Gère le cas où l'image est déjà en cache (sinon elle resterait invisible). */
export default function HeroImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (ref.current?.complete) setLoaded(true);
  }, []);

  return (
    <Image
      ref={ref}
      src={src}
      alt={alt}
      fill
      priority
      sizes="(max-width:820px) 100vw, 640px"
      onLoad={() => setLoaded(true)}
      style={{
        objectFit: "cover",
        opacity: loaded ? 1 : 0,
        transition: "opacity .45s ease",
      }}
    />
  );
}
