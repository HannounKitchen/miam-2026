"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/components/Link";
import Image from "next/image";
import { useFavorites } from "@/lib/favorites";

type Card = { id: string; slug: string; title: string; cover: string | null };
const MAX = 9; // 9 chargées : téléphone = 3 lignes de 3 ; ordinateur = 8 (la 9e est masquée en CSS)

/** « Mes recettes favorites » sous le slider : petites tuiles compactes, nombre limité.
 *  Invisible tant que le visiteur n'a aucun favori. */
export default function HomeFavorites({ lang }: { lang: "fr" | "he" }) {
  const { ids, ready } = useFavorites();
  const he = lang === "he";
  const shown = useMemo(() => [...ids].slice(0, MAX), [ids]);
  const key = shown.join(",");
  const [cards, setCards] = useState<Record<string, Card>>({});

  useEffect(() => {
    if (!ready || !key) return;
    const missing = key.split(",").filter((id) => !cards[id]);
    if (!missing.length) return;
    fetch(`/api/fav-cards?lang=${lang}&ids=${missing.join(",")}`)
      .then((r) => r.json())
      .then((list: Card[]) => setCards((c) => ({ ...c, ...Object.fromEntries(list.map((x) => [x.id, x])) })))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready, lang]);

  const list = shown.map((id) => cards[id]).filter(Boolean);
  if (!ready || ids.size === 0 || list.length === 0) return null;

  return (
    <section className="hfav favs" aria-label={he ? "המתכונים המועדפים שלי" : "Mes recettes favorites"}>
      <div className="hfav-head">
        <h2 className="serif">{he ? "המתכונים המועדפים שלי" : "Mes recettes favorites"}</h2>
        <Link href="/mes-favoris">{he ? `לכל המועדפים (${ids.size})` : `Tout voir (${ids.size})`} →</Link>
      </div>
      <div className="hfav-grid">
        {list.map((c) => (
          <Link key={c.id} href={`/recettes/${c.slug}`} className="hfav-box" title={c.title} aria-label={c.title}>
            <span className="hfav-ph">{c.cover && <Image src={c.cover} alt="" width={300} height={300} sizes="(max-width:760px) 33vw, 44px" />}</span>
            <span className="hfav-t">{c.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
