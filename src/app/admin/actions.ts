"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { saveRecipe, type SaveInput } from "@/app/ajouter/actions";
import { approvalMail, sendMail } from "@/lib/mail";
import { describeChanges, recipeToInitial, type EditorInitial } from "@/lib/editorInitial";
import { SITE } from "@/lib/site";
import { logActivity } from "@/lib/activity";

/** Vérifie le rôle côté serveur (la base re-vérifie aussi via ses règles RLS). */
async function adminClient() {
  const a = await getAccount();
  if (!isAdmin(a)) throw new Error("forbidden");
  return { sb: await createClient(), me: a!.id, account: a! };
}

/** Réservé au super admin (slider « À la une », journal d'activité). */
async function superClient() {
  const a = await getAccount();
  if (!a || a.role !== "super_admin") throw new Error("forbidden");
  return { sb: await createClient(), me: a.id };
}

async function titleOf(sb: Awaited<ReturnType<typeof createClient>>, id: string) {
  const r = await sb.from("recipes").select("title_fr").eq("id", id).maybeSingle();
  return ((r.data?.title_fr as string | undefined) ?? "") || "Recette";
}

const refresh = () => {
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/recherche");
};

type MailState = "sent" | "off" | "none" | "failed";

/** Prévient l'auteur que sa recette est en ligne (e-mail lu via la fonction SQL réservée aux admins). */
async function notifyAuthor(
  sb: Awaited<ReturnType<typeof createClient>>,
  recipeId: string,
  changes: string[],
  message: string,
): Promise<MailState> {
  const r = await sb.from("recipes").select("title_fr,slug,author_id").eq("id", recipeId).maybeSingle();
  if (!r.data) return "none";
  const em = await sb.rpc("admin_author_email", { p_recipe: recipeId });
  const to = typeof em.data === "string" ? em.data : null;
  if (!to) return "none";
  let name = "";
  if (r.data.author_id) {
    const p = await sb.from("profiles").select("display_name").eq("id", r.data.author_id).maybeSingle();
    name = ((p.data?.display_name as string | null) ?? "").split(" ")[0];
  }
  const mail = approvalMail({
    name,
    title: r.data.title_fr as string,
    url: `${SITE}/recettes/${r.data.slug}`,
    changes,
    message,
  });
  const res = await sendMail(to, mail.subject, mail.text, mail.html);
  return res.sent ? "sent" : res.reason === "not_configured" ? "off" : "failed";
}

export async function approveRecipe(formData: FormData) {
  const { sb, me, account } = await adminClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const message = String(formData.get("message") ?? "").trim().slice(0, 500);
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
  const mail = await notifyAuthor(sb, id, [], message);
  await logActivity(sb, account, "approved", { id, title: await titleOf(sb, id) });
  refresh();
  redirect(`/admin?modere=ok&mail=${mail}`);
}

/** Corrections faites par l'admin dans l'éditeur → publication + e-mail qui liste les modifications. */
export async function approveWithEdits(
  input: SaveInput,
  recipeId: string,
  message: string,
): Promise<{ ok: true; slug: string; mail: MailState } | { ok: false }> {
  const { sb, me, account } = await adminClient();

  // état « avant » (recette telle que proposée)
  const cur = await sb
    .from("recipes")
    .select("id,title_fr,description_fr,tip_fr,prep_time_min,cook_time_min,rest_time_min,servings,difficulty,cover_image,ingredients,steps")
    .eq("id", recipeId)
    .maybeSingle();
  if (!cur.data) return { ok: false };
  const links = await sb.from("recipe_categories").select("categories(slug,type)").eq("recipe_id", recipeId);
  const cats = ((links.data ?? []) as unknown as { categories: { slug: string; type: string } | null }[])
    .map((l) => l.categories)
    .filter((c): c is { slug: string; type: string } => !!c);
  const before = recipeToInitial(cur.data as Parameters<typeof recipeToInitial>[0], cats);

  const res = await saveRecipe({ ...input, id: recipeId, intent: "all" }, true);
  if (!res.ok) return { ok: false };
  await sb
    .from("recipes")
    .update({ moderation_note: null, moderated_at: new Date().toISOString(), moderated_by: me })
    .eq("id", recipeId);

  const t = (min: number) => ({ h: min >= 60 ? String(Math.floor(min / 60)) : "", m: min % 60 ? String(min % 60) : "" });
  const after: Omit<EditorInitial, "id"> = {
    title: input.title,
    desc: input.desc,
    prep: t(input.prepMin),
    cook: t(input.cookMin),
    rest: t(input.restMin),
    servings: input.servings ? String(input.servings) : "",
    difficulty: input.difficulty,
    categories: input.categories,
    fetes: input.fetes,
    origins: input.origins,
    tip: input.tip,
    photo: input.cover,
    ings: input.ings.map((g, i) => ({ id: i, name: g.name, rows: g.rows.map((r, j) => ({ id: j, text: r.text })) })),
    steps: input.steps.map((g, i) => ({ id: i, name: g.name, rows: g.rows.map((r, j) => ({ id: j, text: r.text })) })),
  };
  const changes = describeChanges(before, after);
  const mail = await notifyAuthor(sb, recipeId, changes, message.trim().slice(0, 500));
  await logActivity(sb, account, "approved_edits", { id: recipeId, title: input.title }, changes.slice(0, 6).join(" · "));
  refresh();
  return { ok: true, slug: res.slug, mail };
}

export async function rejectRecipe(formData: FormData) {
  const { sb, me, account } = await adminClient();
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
  await logActivity(sb, account, "rejected", { id, title: await titleOf(sb, id) }, note || undefined);
  refresh();
  redirect("/admin?modere=refuse");
}

export async function unpublishRecipe(formData: FormData) {
  const { sb } = await superClient(); // dépublier : réservé au super admin
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await sb.from("recipes").update({ status: "draft", is_featured: false, featured_order: null }).eq("id", id);
  refresh();
}

export async function addFeatured(formData: FormData) {
  const { sb } = await superClient();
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
  const { sb } = await superClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await sb.from("recipes").update({ is_featured: false, featured_order: null }).eq("id", id);
  refresh();
}

/** Monte (-1) ou descend (+1) une recette dans le slider « À la une ». */
export async function moveFeatured(formData: FormData) {
  const { sb } = await superClient();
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

/** Réglages du slider d'accueil : catégorie (tirage au hasard) + texte d'affiche (FR/HE) + nombre de cartes. */
export async function saveSlider(formData: FormData) {
  const { sb } = await superClient();
  const category = String(formData.get("category") ?? "").trim() || null;
  const label_fr = String(formData.get("label_fr") ?? "").trim().slice(0, 40);
  const label_he = String(formData.get("label_he") ?? "").trim().slice(0, 40);
  const count = Math.min(Math.max(parseInt(String(formData.get("count") ?? "12"), 10) || 12, 4), 24);
  await sb
    .from("site_settings")
    .upsert({ key: "slider", value: { category, label_fr, label_he, count }, updated_at: new Date().toISOString() });
  revalidatePath("/", "layout");
  redirect("/admin?slider=ok#une");
}

/** Suggestion de modification : marquée « traitée » ou « refusée » (elle disparaît de la liste à modérer). */
export async function handleSuggestion(formData: FormData) {
  const { sb, me } = await adminClient();
  const id = String(formData.get("id") ?? "");
  const status = formData.get("status") === "rejected" ? "rejected" : "done";
  if (!id) return;
  await sb.from("recipe_suggestions").update({ status, handled_at: new Date().toISOString(), handled_by: me }).eq("id", id);
  revalidatePath("/admin");
  redirect("/admin?f=modifs#moderation");
}

export type HeInput = {
  title: string;
  description: string;
  tip: string;
  ings: { section: string; items: { name: string; notes: string }[] }[];
  steps: { section: string; items: { title: string; text: string }[] }[];
};

/** Enregistre la version hébreu d'une recette (la structure et le français ne changent pas). */
export async function saveHebrew(recipeId: string, input: HeInput): Promise<{ ok: boolean; slug?: string }> {
  const { sb, account } = await adminClient();
  const cur = await sb.from("recipes").select("slug,ingredients,steps").eq("id", recipeId).maybeSingle();
  if (!cur.data) return { ok: false };
  const ings = (cur.data.ingredients ?? []) as import("@/lib/types").IngredientSection[];
  const steps = (cur.data.steps ?? []) as import("@/lib/types").StepSection[];
  if (ings.length !== input.ings.length || steps.length !== input.steps.length) return { ok: false };
  const t = (v: string) => v.trim();
  const newIngs = ings.map((g, i) => {
    if (g.items.length !== input.ings[i].items.length) throw new Error("structure");
    return {
      ...g,
      section_he: t(input.ings[i].section),
      items: g.items.map((it, j) => ({ ...it, name_he: t(input.ings[i].items[j].name), notes_he: t(input.ings[i].items[j].notes) })),
    };
  });
  const newSteps = steps.map((g, i) => {
    if (g.items.length !== input.steps[i].items.length) throw new Error("structure");
    return {
      ...g,
      section_he: t(input.steps[i].section),
      items: g.items.map((it, j) => ({ ...it, title_he: t(input.steps[i].items[j].title), text_he: t(input.steps[i].items[j].text) })),
    };
  });
  const up = await sb
    .from("recipes")
    .update({
      title_he: t(input.title) || null,
      description_he: t(input.description) || null,
      tip_he: t(input.tip) || null,
      ingredients: newIngs,
      steps: newSteps,
    })
    .eq("id", recipeId);
  if (up.error) return { ok: false };
  await logActivity(sb, account, "hebrew_edit", { id: recipeId, title: await titleOf(sb, recipeId) });
  revalidatePath(`/recettes/${cur.data.slug}`);
  return { ok: true, slug: cur.data.slug as string };
}

/** Journal d'activité des admins : marquer comme vu (une entrée, ou toutes). */
export async function markActivitySeen(formData: FormData) {
  const { sb } = await superClient();
  const id = String(formData.get("id") ?? "");
  const q = sb.from("admin_activity").update({ seen_at: new Date().toISOString() }).is("seen_at", null);
  await (id ? q.eq("id", id) : q);
  revalidatePath("/admin");
  redirect("/admin#activite");
}

/** Suppression définitive d'une recette (super admin seulement). Ses favoris, notes et suggestions disparaissent avec elle. */
export async function deleteRecipe(formData: FormData) {
  const { sb } = await superClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const del = await sb.from("recipes").delete().eq("id", id);
  refresh();
  redirect(del.error ? "/admin?supprime=erreur" : "/admin?supprime=ok");
}

/** Applique la proposition de l'IA (français corrigé + hébreu + calories/protéines) à une recette enregistrée. */
export async function applyPolish(recipeId: string, res: import("@/lib/aiPolish").PolishResult): Promise<{ ok: boolean; slug?: string }> {
  const { sb, account } = await adminClient();
  const cur = await sb.from("recipes").select("slug,ingredients,steps,servings").eq("id", recipeId).maybeSingle();
  if (!cur.data) return { ok: false };
  const ings = (cur.data.ingredients ?? []) as import("@/lib/types").IngredientSection[];
  const steps = (cur.data.steps ?? []) as import("@/lib/types").StepSection[];
  const { polishFits } = await import("@/lib/aiPolish");
  if (!polishFits(res, { title_fr: "", description_fr: null, tip_fr: null, servings: null, ingredients: ings, steps })) return { ok: false };
  const t = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.round(v) : null);
  const newIngs = ings.map((g, i) => ({
    ...g,
    section_fr: t(res.ings[i].section_fr),
    section_he: t(res.ings[i].section_he),
    items: g.items.map((it, j) => {
      const x = res.ings[i].items[j];
      return { ...it, name_fr: t(x.name_fr) || it.name_fr, notes_fr: t(x.notes_fr), name_he: t(x.name_he), notes_he: t(x.notes_he) };
    }),
  }));
  const newSteps = steps.map((g, i) => ({
    ...g,
    section_fr: t(res.steps[i].section_fr),
    section_he: t(res.steps[i].section_he),
    items: g.items.map((it, j) => {
      const x = res.steps[i].items[j];
      return { ...it, title_fr: t(x.title_fr), text_fr: t(x.text_fr), title_he: t(x.title_he), text_he: t(x.text_he) };
    }),
  }));
  const up = await sb
    .from("recipes")
    .update({
      title_fr: t(res.title_fr) || undefined,
      description_fr: t(res.description_fr) || null,
      tip_fr: t(res.tip_fr) || null,
      title_he: t(res.title_he) || null,
      description_he: t(res.description_he) || null,
      tip_he: t(res.tip_he) || null,
      ingredients: newIngs,
      steps: newSteps,
      calories: num(res.calories),
      protein: num(res.protein),
    })
    .eq("id", recipeId);
  if (up.error) return { ok: false };
  await logActivity(sb, account, "hebrew_edit", { id: recipeId, title: await titleOf(sb, recipeId) });
  revalidatePath(`/recettes/${cur.data.slug}`);
  return { ok: true, slug: cur.data.slug as string };
}
