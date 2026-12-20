import { createClient } from "@/lib/supabase/server";
import { getAccount, isAdmin } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import AdminRecipeBar from "@/components/AdminRecipeBar";

/** Admin / super admin connecté : barre flottante « Modifier » + bascule FR/HE sur chaque recette. */
export default async function RecipeLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const account = await getAccount();
  if (!isAdmin(account)) return <>{children}</>;
  const { slug } = await params;
  const sb = await createClient();
  const { data } = await sb.from("recipes").select("id").eq("slug", slug).maybeSingle();
  return (
    <>
      {children}
      {data?.id && <AdminRecipeBar id={data.id as string} lang={await getLang()} />}
    </>
  );
}
