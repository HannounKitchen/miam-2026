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
    // getClaims vérifie la signature du jeton sur place : aucun aller-retour vers Supabase
    const { data } = await sb.auth.getClaims();
    let c = data?.claims as Record<string, unknown> | undefined;
    if (!c?.sub) {
      // filet de sécurité : sans session, getUser répond sur place ; avec une session, il interroge Supabase
      const g = await sb.auth.getUser();
      if (!g.data.user) return null;
      c = { sub: g.data.user.id, email: g.data.user.email, user_metadata: g.data.user.user_metadata };
    }
    const meta = (c.user_metadata ?? {}) as Record<string, unknown>;
    const u = { id: c.sub as string, email: (c.email as string | undefined) ?? null };
    let role: Role = "member";
    let name: string | null = (meta.full_name as string) || (meta.name as string) || null;
    let avatar: string | null = (meta.avatar_url as string) || null;
    const p = await sb.from("profiles").select("role,display_name,avatar_url").eq("id", u.id).maybeSingle();
    if (p.data) {
      role = (p.data.role as Role) ?? "member";
      name = p.data.display_name ?? name;
      avatar = p.data.avatar_url ?? avatar;
    }
    return { id: u.id, email: u.email, name, avatar, role };
  } catch {
    return null;
  }
});

export const isAdmin = (a: Account | null) => !!a && (a.role === "admin" || a.role === "super_admin");
