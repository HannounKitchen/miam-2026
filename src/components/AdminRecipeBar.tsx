"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/types";

/** Visible seulement pour les admins : modifier la recette, ou basculer sa version français / hébreu. */
export default function AdminRecipeBar({ id, lang }: { id: string; lang: Lang }) {
  const router = useRouter();
  const next: Lang = lang === "he" ? "fr" : "he";
  const switchLang = () => {
    document.cookie = `hk_lang=${next};path=/;max-age=31536000;samesite=lax`;
    router.refresh();
  };
  return (
    <div className="adm-bar" role="toolbar" aria-label="Outils admin">
      <Link className="adm-bar-btn main" href={`/admin/modifier/${id}`}>
        ✎ Modifier la recette (admin)
      </Link>
      <button type="button" className="adm-bar-btn" onClick={switchLang}>
        {next === "he" ? "עברית — version hébreu" : "Français — version française"}
      </button>
    </div>
  );
}
