import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import AccountGate from "@/components/AccountGate";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title:
      lang === "he" ? "רשימת הקניות — Hannoun's Kitchen" : "Liste de courses — Hannoun's Kitchen",
    robots: { index: false },
  };
}

export default async function ListeCoursesPage() {
  const lang = await getLang();
  return (
    <AccountGate
      lang={lang}
      kicker={{ fr: "Mon compte", he: "החשבון שלי" }}
      title={{ fr: "Liste de courses", he: "רשימת הקניות" }}
      desc={{
        fr: "Composez votre liste depuis les recettes, synchronisée sur tous vos appareils et exportable vers Todoist.",
        he: "בנו את רשימת הקניות מתוך המתכונים, מסונכרנת בכל המכשירים וניתנת לייצוא ל-Todoist.",
      }}
    />
  );
}
