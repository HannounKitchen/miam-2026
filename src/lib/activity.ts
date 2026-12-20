import type { createClient } from "@/lib/supabase/server";
import type { Account } from "@/lib/auth";

export type ActivityAction = "approved" | "approved_edits" | "rejected" | "published" | "unpublished" | "hebrew_edit";

export const ACTIVITY_LABEL: Record<string, string> = {
  approved: "a approuvé la recette",
  approved_edits: "a corrigé puis approuvé la recette",
  rejected: "a refusé la recette",
  published: "a publié / mis à jour sur le site la recette",
  unpublished: "a dépublié la recette",
  hebrew_edit: "a modifié la version hébreu de la recette",
};

/** Journalise l'action d'un admin (pas celles du super admin) ; sans effet si la table n'existe pas encore. */
export async function logActivity(
  sb: Awaited<ReturnType<typeof createClient>>,
  account: Account | null,
  action: ActivityAction,
  recipe: { id: string; title: string },
  detail?: string,
) {
  if (!account || account.role !== "admin") return;
  try {
    await sb.from("admin_activity").insert({
      admin_id: account.id,
      action,
      recipe_id: recipe.id,
      recipe_title: recipe.title.slice(0, 200),
      detail: detail?.slice(0, 500) ?? null,
    });
  } catch {}
}
