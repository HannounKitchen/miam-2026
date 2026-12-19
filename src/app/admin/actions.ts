"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";

/** Vérifie le rôle côté serveur (la base re-vérifie aussi via ses règles RLS). */
async function adminClient() {
  const a = await getAccount();
  if (!isAdmin(a)) throw new Error("forbidden");
  return { sb: await createClient(), me: a!.id };
}

const refresh = () => {
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/recherche");
};

export async function approveRecipe(formData: FormData) {
  const { sb, me } = await adminClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await sb
    .from("recipes")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
      moderation_note: null,
      moderated_at: new Date().toISOString(),
      moderated_by: me,
    })
    .eq("id", id);
  refresh();
}

export async function rejectRecipe(formData: FormData) {
  const { sb, me } = await adminClient();
  const id = String(formData.get("id") ?? "");
  const note = String(formData.get("note") ?? "").trim().slice(0, 300);
  if (!id) return;
  await sb
    .from("recipes")
    .update({
      status: "private",
      moderation_note: note || "Non retenue pour le site.",
      moderated_at: new Date().toISOString(),
      moderated_by: me,
    })
    .eq("id", id);
  refresh();
}

export async function unpublishRecipe(formData: FormData) {
  const { sb } = await adminClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await sb.from("recipes").update({ status: "draft", is_featured: false, featured_order: null }).eq("id", id);
  refresh();
}

export async function addFeatured(formData: FormData) {
  const { sb } = await adminClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const last = await sb
    .from("recipes")
    .select("featured_order")
    .eq("is_featured", true)
    .order("featured_order", { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();
  const next = ((last.data?.featured_order as number | null) ?? 0) + 1;
  await sb.from("recipes").update({ is_featured: true, featured_order: next }).eq("id", id);
  refresh();
}

export async function removeFeatured(formData: FormData) {
  const { sb } = await adminClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await sb.from("recipes").update({ is_featured: false, featured_order: null }).eq("id", id);
  refresh();
}

/** Monte (-1) ou descend (+1) une recette dans le slider « À la une ». */
export async function moveFeatured(formData: FormData) {
  const { sb } = await adminClient();
  const id = String(formData.get("id") ?? "");
  const dir = Number(formData.get("dir") ?? 0);
  if (!id || !dir) return;
  const list = await sb
    .from("recipes")
    .select("id")
    .eq("is_featured", true)
    .order("featured_order", { ascending: true, nullsFirst: false });
  const ids = (list.data ?? []).map((r) => r.id as string);
  const i = ids.indexOf(id);
  const j = i + (dir > 0 ? 1 : -1);
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  for (let k = 0; k < ids.length; k++) {
    await sb.from("recipes").update({ featured_order: k + 1 }).eq("id", ids[k]);
  }
  refresh();
}
