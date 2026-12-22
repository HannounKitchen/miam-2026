"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { readRecent, type Recent } from "@/lib/recent";

/** « Vu récemment » : invisible tant que le visiteur n'a ouvert aucune recette. */
export default function HomeRecent({ lang }: { lang: "fr" | "he" }) {
  const [list, setList] = useState<Recent[]>([]);
  useEffect(() => {
    const load = () => setList(readRecent());
    load();
    // retour arrière du navigateur : la liste est relue
    window.addEventListener("pageshow", load);
    return () => window.removeEventListener("pageshow", load);
  }, []);
  if (!list.length) return null;
  const he = lang === "he";
  return (
    <section className="hfav" aria-label={he ? "נצפו לאחרונה" : "Vu récemment"}>
      <div className="hfav-head">
        <h2 className="serif">{he ? "נצפו לאחרונה" : "Vu récemment"}</h2>
      </div>
      <div className="hrec-grid">
        {list.map((r) => {
          const title = (he && r.he) || r.fr;
          return (
            <Link key={r.slug} href={`/recettes/${r.slug}`} className="hrec-box">
              <span className="hrec-ph">{r.cover && <Image src={r.cover} alt="" width={240} height={180} sizes="(max-width:760px) 30vw, 180px" />}</span>
              <span className="hrec-t">{title}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
