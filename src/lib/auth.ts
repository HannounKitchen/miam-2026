import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Role = "member" | "admin" | "super_admin";
export type Account = {
  id: string;
  email: string | null;
  name: string | null;
  avatar: string | null;
  role: Role;
};

/** Compte connecté (ou null pour un visiteur). Ne lève jamais d'erreur : en cas de souci → visiteur. */
export const getAccount = cache(async (): Promise<Account | null> => {
  try {
    const sb = await createClient();
    const { data } = await sb.auth.getUser();
    const u = data.user;
    if (!u) return null;
    let role: Role = "member";
    let name: string | null =
      (u.user_metadata?.full_name as string) || (u.user_metadata?.name as string) || null;
    let avatar: string | null = (u.user_metadata?.avatar_url as string) || null;
    const p = await sb.from("profiles").select("role,display_name,avatar_url").eq("id", u.id).maybeSingle();
    if (p.data) {
      role = (p.data.role as Role) ?? "member";
      name = p.data.display_name ?? name;
      avatar = p.data.avatar_url ?? avatar;
    }
    return { id: u.id, email: u.email ?? null, name, avatar, role };
  } catch {
    return null;
  }
});

export const isAdmin = (a: Account | null) => !!a && (a.role === "admin" || a.role === "super_admin");
