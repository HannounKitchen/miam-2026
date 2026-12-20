"use client";

import { useState } from "react";

/** Barre de recherche pour ajouter à la main une recette au slider. */
export default function FeaturedPicker({
  options,
  action,
}: {
  options: { id: string; title: string }[];
  action: (formData: FormData) => void | Promise<void>;
}) {
  const [q, setQ] = useState("");
  const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const hits = q.trim() ? options.filter((o) => norm(o.title).includes(norm(q.trim()))).slice(0, 8) : [];
  return (
    <div className="fp">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Rechercher une recette à mettre en avant…"
        aria-label="Rechercher une recette à mettre en avant"
      />
      {q.trim() && (
        <ul className="fp-list">
          {hits.length === 0 && <li className="fp-none">Aucune recette trouvée</li>}
          {hits.map((o) => (
            <li key={o.id}>
              <span>{o.title}</span>
              <form action={action}>
                <input type="hidden" name="id" value={o.id} />
                <button className="adm-btn ok" type="submit">Mettre en avant</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
