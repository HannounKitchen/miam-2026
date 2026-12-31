import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** Programmation hebdomadaire du slider (ex. Shabbat). Jours : 0 = dimanche … 5 = vendredi, 6 = samedi. */
export type SliderSchedule = {
  on: boolean;
  fromDay: number;
  fromTime: string;
  toDay: number;
  toTime: string;
  category: string;
  label_fr: string;
  label_he: string;
};
export type SliderSettings = { category: string | null; label_fr: string; label_he: string; count: number; schedule: SliderSchedule; scheduled?: boolean };

export const DEFAULT_SCHEDULE: SliderSchedule = { on: false, fromDay: 5, fromTime: "00:00", toDay: 0, toTime: "00:00", category: "chabbat", label_fr: "Shabbat", label_he: "שבת" };
export const TIME_ZONE = "Europe/Paris";

/** Minutes écoulées depuis dimanche 0 h, à l'heure de Paris. */
function weekMinute(now: Date): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  );
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday) * 1440 + Number(p.hour) * 60 + Number(p.minute);
}

export function scheduleActive(s: SliderSchedule, now = new Date()): boolean {
  if (!s.on) return false;
  const at = (d: number, t: string) => {
    const [h, m] = t.split(":").map(Number);
    return d * 1440 + (h || 0) * 60 + (m || 0);
  };
  const from = at(s.fromDay, s.fromTime);
  const to = at(s.toDay, s.toTime);
  const n = weekMinute(now);
  return from <= to ? n >= from && n < to : n >= from || n < to; // la plage peut passer la fin de semaine
}

/** Réglages enregistrés (pour l'admin). Null si la migration 0012 n'est pas lancée. */
export const getSavedSlider = cache(async (): Promise<SliderSettings | null> => {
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
      schedule: { ...DEFAULT_SCHEDULE, ...(v.schedule ?? {}) },
    };
  } catch {
    return null;
  }
});

/** Réglages du slider à cet instant : la programmation, quand elle est en cours, remplace la catégorie et le texte. */
export async function getSliderSettings(): Promise<SliderSettings | null> {
  const s = await getSavedSlider();
  if (!s || !scheduleActive(s.schedule)) return s;
  const p = s.schedule;
  return { ...s, category: p.category || null, label_fr: p.label_fr, label_he: p.label_he, scheduled: true };
}
