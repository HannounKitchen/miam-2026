import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import AccountGate from "@/components/AccountGate";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "המתכונים שלי — Hannoun's Kitchen" : "Mes recettes — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function MesRecettesPage() {
  const lang = await getLang();
  return (
    <AccountGate
      lang={lang}
      kicker={{ fr: "Mon compte", he: "החשבון שלי" }}
      title={{ fr: "Mes recettes", he: "המתכונים שלי" }}
      desc={{
        fr: "Les recettes que vous avez ajoutées apparaîtront ici.",
        he: "המתכונים שהוספתם יופיעו כאן.",
      }}
    />
  );
}
