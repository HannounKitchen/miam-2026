import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import AccountGate from "@/components/AccountGate";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title:
      lang === "he" ? "ניהול החשבון — Hannoun's Kitchen" : "Gestion du compte — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function GestionComptePage() {
  const lang = await getLang();
  return (
    <AccountGate
      lang={lang}
      kicker={{ fr: "Mon compte", he: "החשבון שלי" }}
      title={{ fr: "Gestion du compte", he: "ניהול החשבון" }}
      desc={{
        fr: "Gérez vos informations, votre langue et vos préférences depuis cet espace.",
        he: "נהלו את הפרטים, השפה וההעדפות שלכם מכאן.",
      }}
    />
  );
}
