"use client";

import { toggleFavorite, useFavorites } from "@/lib/favorites";

/** Bouton « Ajouter aux favoris » de la page recette.
 *  Mémorise localement (localStorage) tant que la connexion n'est pas branchée. */
export default function FavButton({
  recipeId,
  label,
  labelOn,
  title,
}: {
  recipeId: string;
  label: string;
  labelOn: string;
  title: string;
}) {
  const { ids } = useFavorites();
  const on = ids.has(recipeId);
  const toggle = () => toggleFavorite(recipeId);

  return (
    <button
      type="button"
      className={`favbtn${on ? " on" : ""}`}
      title={title}
      aria-pressed={on}
      onClick={toggle}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M12 3l2.7 5.8 6.3.8-4.7 4.3 1.3 6.3L12 17.8 6.1 20.6l1.3-6.3L2.7 9.6l6.3-.8z" />
      </svg>
      <span>{on ? labelOn : label}</span>
    </button>
  );
}
