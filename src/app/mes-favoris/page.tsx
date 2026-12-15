import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import AccountGate from "@/components/AccountGate";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "המועדפים שלי — Hannoun's Kitchen" : "Mes favoris — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function FavorisPage() {
  const lang = await getLang();
  return (
    <AccountGate
      lang={lang}
      kicker={{ fr: "Mon compte", he: "החשבון שלי" }}
      title={{ fr: "Mes favoris", he: "המועדפים שלי" }}
      desc={{
        fr: "Retrouvez ici les recettes que vous avez mises en favori, sur tous vos appareils.",
        he: "כאן יופיעו המתכונים ששמרתם כמועדפים, בכל המכשירים שלכם.",
      }}
    />
  );
}
