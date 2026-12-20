"use client";

import { usePathname, useRouter } from "next/navigation";
import { toggleFavorite, useFavorites } from "@/lib/favorites";

/** Étoile favori sur les cartes : réservée aux comptes connectés (sinon renvoi vers la connexion, puis retour sur la page). */
export default function FavStar({ label, recipeId }: { label: string; recipeId: string }) {
  const { ids, ready, loggedIn } = useFavorites();
  const router = useRouter();
  const path = usePathname();
  const on = ids.has(recipeId);
  return (
    <button
      type="button"
      className={on ? "fav on" : "fav"}
      title={label}
      aria-label={label}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!on && ready && !loggedIn) {
          router.push(`/connexion?next=${encodeURIComponent(path)}`);
          return;
        }
        if (ready) toggleFavorite(recipeId);
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M12 3l2.7 5.8 6.3.8-4.7 4.3 1.3 6.3L12 17.8 6.1 20.6l1.3-6.3L2.7 9.6l6.3-.8z" />
      </svg>
    </button>
  );
}
