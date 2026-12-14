import Link from "next/link";
import type { Metadata } from "next";
import { getLang, uiStrings } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: lang === "he" ? "אודות — Hannoun's Kitchen" : "À propos — Hannoun's Kitchen",
    description:
      lang === "he"
        ? "הסיפור של Hannoun's Kitchen — מטבח משפחתי שעובר מדור לדור."
        : "L'histoire de Hannoun's Kitchen — une cuisine de famille transmise de génération en génération.",
  };
}

export default async function AboutPage() {
  const lang = await getLang();
  const s = uiStrings(lang);

  const paras =
    lang === "he"
      ? [
          "Hannoun's Kitchen נולד מרצון פשוט: לשמור במקום אחד את המתכונים האהובים של המשפחה, כדי שלא יאבדו וימשיכו לעבור הלאה.",
          "מהקלאסיקות הספרדיות ועד המתוקים האשכנזיים, דרך טעמי המזרח התיכון — כל מנה מספרת סיפור, חג, רגע משותף סביב השולחן.",
          "האתר נגיש לכולם, בחינם, בצרפתית ובעברית. בלי פרסומות, בלי מעקב — רק מתכונים לבשל ולחלוק.",
        ]
      : [
          "Hannoun's Kitchen est né d'une envie simple : réunir au même endroit les recettes préférées de la famille, pour qu'elles ne se perdent pas et continuent de se transmettre.",
          "Des classiques séfarades aux douceurs ashkénazes, en passant par les saveurs du Moyen-Orient, chaque plat raconte une histoire, une fête, un moment partagé autour de la table.",
          "Le site est accessible à tous, gratuitement, en français et en hébreu. Sans publicité, sans suivi — juste des recettes à cuisiner et à partager.",
        ];

  return (
    <div className="wrap">
      <header className="pagehead">
        <span className="kicker">{s["about.kicker"]}</span>
        <h1 className="serif">{s["about.title"]}</h1>
      </header>

      <div className="prose">
        {paras.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <div className="prose-actions">
        <Link className="wbtn primary" href="/categories">
          {s["home.browse"]}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
