import { createClient } from "@/lib/supabase/server";

export type SliderSettings = { category: string | null; label_fr: string; label_he: string; count: number };

/** Réglages du slider d'accueil + texte d'affiche (menu). Null si la migration 0012 n'est pas lancée. */
export async function getSliderSettings(): Promise<SliderSettings | null> {
  try {
    const sb = await createClient();
    const { data, error } = await sb.from("site_settings").select("value").eq("key", "slider").maybeSingle();
    if (error || !data) return null;
    const v = data.value as Partial<SliderSettings>;
    return {
      category: v.category || null,
      label_fr: v.label_fr ?? "",
      label_he: v.label_he ?? "",
      count: Math.min(Math.max(Number(v.count) || 12, 4), 24),
    };
  } catch {
    return null;
  }
}
