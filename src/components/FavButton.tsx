"use client";

import { usePathname, useRouter } from "next/navigation";
import { toggleFavorite, useFavorites } from "@/lib/favorites";

/** Bouton « Ajouter aux favoris » de la page recette.
 *  Visiteur non connecté : renvoyé vers la connexion, puis ramené sur la recette. */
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
  const { ids, ready, loggedIn } = useFavorites();
  const router = useRouter();
  const path = usePathname();
  const on = ids.has(recipeId);
  const toggle = () => {
    if (!on && ready && !loggedIn) {
      router.push(`/connexion?next=${encodeURIComponent(path)}`);
      return;
    }
    if (!ready) return;
    toggleFavorite(recipeId);
  };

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
