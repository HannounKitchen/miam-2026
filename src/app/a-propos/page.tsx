import type { Metadata } from "next";
import Image from "next/image";
import { langAlternates } from "@/lib/langPath";
import { getLang } from "@/lib/i18n";
import { getPublishedCount } from "@/lib/recipes";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    alternates: langAlternates("/a-propos", lang),
    title: lang === "he" ? "אודות — Hannoun's Kitchen" : "À propos — Hannoun's Kitchen",
    description:
      lang === "he"
        ? "הסיפור של Hannoun's Kitchen — מטבח של משפחה אחת, בין מורשת אשכנזית, ספרדית, בישול צרפתי ומטבח המזרח התיכון."
        : "L'histoire de Hannoun's Kitchen — la cuisine d'une famille, entre héritages ashkénaze, séfarade, cuisine française et du Moyen-Orient.",
  };
}

const IC = {
  cuisines: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11h18a9 9 0 0 1-18 0z" /><path d="M12 11V8" /><path d="M8.5 11c-.3-1.6.6-2.6 1.5-3.2.6-.4 1-1 .8-1.8" /><line x1="4" y1="20" x2="20" y2="20" /></svg>
  ),
  casher: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l8 3v6c0 5-3.4 8.3-8 11-4.6-2.7-8-6-8-11V5z" /><path d="M9 12l2 2 4-4" /></svg>
  ),
  recettes: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M19 19H6a2 2 0 0 0-2 2" /></svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
  ),
};

export default async function AboutPage() {
  const lang = await getLang();
  const count = await getPublishedCount();
  const he = lang === "he";

  const c = he
    ? {
        bannerLabel: "משפחת אנון במטבח",
        kicker: "אודות",
        h1a: "המטבח של",
        h1b: "משפחה אחת",
        lead: "שלוש מורשות — אשכנזית, ספרדית והבישול המקצועי הצרפתי — סביב אותו שולחן.",
        cards: [
          { b: "4 מטבחים", s: "ספרדי, אשכנזי, צרפתי ומזרח תיכוני" },
          { b: "100% כשר", s: "כל המתכונים, בלי יוצא דופן" },
          { b: count ? `${count} מתכונים` : "מתכונים", s: "מהמהיר ועד הקלאסיקה הגדולה" },
        ],
        contactH: "שאלה? הצעה?",
        contactP: "התלבטות על מתכון, רעיון להציע או זיכרון לחלוק? כתבו לי, אשמח לענות.",
        contactBtn: "לכתוב לנועם",
        sign: "— נועם אנון",
      }
    : {
        bannerLabel: "La famille Hannoun aux fourneaux",
        kicker: "À propos",
        h1a: "La cuisine",
        h1b: "d'une famille",
        lead: "Trois héritages — ashkénaze, séfarade et la cuisine professionnelle française — réunis autour d'une même table.",
        cards: [
          { b: "4 cuisines", s: "Séfarade, ashkénaze, française & Moyen-Orient" },
          { b: "100 % casher", s: "Toutes les recettes, sans exception" },
          { b: count ? `${count} recettes` : "Des recettes", s: "De l'express au grand classique" },
        ],
        contactH: "Une question ? Une suggestion ?",
        contactP:
          "Une interrogation sur une recette, une idée à proposer ou un souvenir à partager ? Écrivez-moi, je réponds avec plaisir.",
        contactBtn: "Écrire à Noam",
        sign: "— Noam Hannoun",
      };

  const cardIcons = [IC.cuisines, IC.casher, IC.recettes];

  return (
    <div className="wrap">
      <div className="ap-banner">
        <Image
          src="/img/famille-cuisine.jpg"
          alt={c.bannerLabel}
          fill
          priority
          sizes="(max-width: 1200px) 100vw, 1200px"
          style={{ objectFit: "cover", objectPosition: "center 12%" }}
        />
        <div className="ph-label">{c.bannerLabel}</div>
      </div>

      <div className="ap-body">
        <span className="kicker">{c.kicker}</span>
        <h1 className="serif">
          {c.h1a} <br />
          {c.h1b}
        </h1>
        <p className="lead">{c.lead}</p>

        <article className="ap-prose">
          {he ? (
            <>
              <p>
                התלבטתי הרבה על מה לכתוב כאן, כי לתאר את המשפחה שלך זה בעצם לא פשוט. מצד
                אחד שורשים <b>אשכנזיים</b>, מצד שני <b>ספרדיים</b>, ובאמצע אבא טבח מקצועי:
                משלושת ההיתרים האלה נולדות פגישות יפות — והרבה דברים טובים לחלוק.
              </p>
              <p>
                תמצאו כאן קצת מהכול: מתכונים מהירים, מוכנים בכמה דקות, אחרים שלוקחים
                שעות, וכמה קלאסיקות גדולות של המטבח והקונדיטוריה <b>הצרפתית</b>, בגרסה
                ביתית.
              </p>
              <p>
                המשותף לכולם? כולם <b>100% כשרים</b>. בלי רגלי צפרדע כאן, אבל קוסקוס,
                מילפיי, קסטל ואלף מעדנים נוספים מכל המוצאים.
              </p>
              <p>ביקור נעים — ובעיקר, בתיאבון.</p>
            </>
          ) : (
            <>
              <p>
                J'ai longtemps hésité sur ce que je pourrais écrire ici. Car décrire sa
                famille n'a, au fond, rien de simple. D'un côté des racines{" "}
                <b>ashkénazes</b>, de l'autre <b>séfarades</b>, et au milieu un père
                cuisinier professionnel : de ces trois héritages naissent de belles
                rencontres — et beaucoup de bonnes choses à partager.
              </p>
              <p>
                Vous trouverez donc ici un peu de tout : des recettes express, prêtes en
                quelques minutes, d'autres qui prennent leur temps sur plusieurs heures,
                et quelques grands classiques de la cuisine et de la pâtisserie{" "}
                <b>françaises</b>, revisités à la maison.
              </p>
              <p>
                Leur point commun ? Toutes sont <b>100 % casher</b>. Pas de cuisses de
                grenouilles ici, mais du couscous, des mille-feuilles, du castel et mille
                autres délices venus de toutes les origines.
              </p>
              <p>Bonne visite — et surtout, bon appétit.</p>
            </>
          )}
          <p className="ap-sign">{c.sign}</p>
        </article>
      </div>

      <div className="ap-cards">
        {c.cards.map((card, i) => (
          <div className="ap-c" key={i}>
            <div className="ico">{cardIcons[i]}</div>
            <b>{card.b}</b>
            <small>{card.s}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
