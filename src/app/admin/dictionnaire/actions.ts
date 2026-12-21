"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { normalizeAliases } from "@/lib/aliases";

async function adminClient() {
  const a = await getAccount();
  if (!isAdmin(a)) throw new Error("forbidden");
  return await createClient();
}

const txt = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function saveEntry(fd: FormData) {
  const sb = await adminClient();
  const id = txt(fd, "id", 60);
  const row = {
    term_fr: txt(fd, "term_fr", 80),
    variants_fr: normalizeAliases(txt(fd, "variants_fr", 600)),
    def_fr: txt(fd, "def_fr", 800),
    term_he: txt(fd, "term_he", 80),
    variants_he: normalizeAliases(txt(fd, "variants_he", 600)),
    def_he: txt(fd, "def_he", 800),
  };
  if (!row.term_fr || !row.def_fr) redirect("/admin/dictionnaire?r=vide");
  const res = id ? await sb.from("glossary").update(row).eq("id", id) : await sb.from("glossary").insert(row);
  revalidatePath("/admin/dictionnaire");
  redirect(`/admin/dictionnaire?r=${res.error ? "erreur" : id ? "modifie" : "ajoute"}`);
}

export async function deleteEntry(fd: FormData) {
  const sb = await adminClient();
  const id = txt(fd, "id", 60);
  const res = await sb.from("glossary").delete().eq("id", id);
  revalidatePath("/admin/dictionnaire");
  redirect(`/admin/dictionnaire?r=${res.error ? "erreur" : "supprime"}`);
}
