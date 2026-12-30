import type { Metadata } from "next";
import "./globals.css";
import { getLang, isRtl, uiStrings } from "@/lib/i18n";
import SiteHeader from "@/components/SiteHeader";
import { getPublishedCount } from "@/lib/recipes";
import { getSliderSettings } from "@/lib/siteSettings";
import SiteFooter from "@/components/SiteFooter";
import Fab from "@/components/Fab";
import AddToHome from "@/components/AddToHome";
import Tour from "@/components/Tour";
import LangGate from "@/components/LangGate";
import { getAccount, isAdmin } from "@/lib/auth";
import Tracker from "@/components/Tracker";
import { LangProvider } from "@/components/Link";
import { SITE } from "@/lib/site";
import { SPLASH_SIZES } from "@/lib/splash";

export async function generateMetadata(): Promise<Metadata> {
  const he = (await getLang()) === "he";
  const title = he ? "Hannoun's Kitchen — מתכוני בישול משפחתיים" : "Hannoun's Kitchen — Recettes de cuisine familiale";
  const description = he
    ? "Hannoun's Kitchen (מיאם הנון): מתכוני בישול כשרים — צרפתי, ספרדי, אשכנזי ומזרח־תיכוני — שעוברים במשפחה מדור לדור."
    : "Hannoun's Kitchen (Miam Hannoun) : recettes de cuisine casher française, séfarade, ashkénaze et du Moyen-Orient, transmises en famille.";
  return {
    metadataBase: new URL(SITE),
    title,
    description,
    applicationName: "Hannoun's Kitchen",
    keywords: ["Hannoun's Kitchen", "Miam Hannoun", "recettes casher", "cuisine séfarade", "cuisine ashkénaze", "recettes de famille"],
    openGraph: {
      type: "website",
      siteName: "Hannoun's Kitchen",
      title,
      description: he
        ? "מתכוני בישול כשרים — צרפתי, ספרדי, אשכנזי ומזרח־תיכוני — שעוברים במשפחה מדור לדור."
        : "Recettes de cuisine casher française, séfarade, ashkénaze et du Moyen-Orient, transmises en famille.",
      locale: he ? "he_IL" : "fr_FR",
      url: he ? `${SITE}/he` : SITE,
    },
  };
}

// Données structurées « site » : aident Google à associer le nom « Hannoun's Kitchen » à ce site.
const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: SITE,
      name: "Hannoun's Kitchen",
      alternateName: ["Miam Hannoun", "Hannoun Kitchen", "miam.hannoun.net"],
      inLanguage: ["fr", "he"],
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE}/recherche?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE}/#organization`,
      name: "Hannoun's Kitchen",
      url: SITE,
      logo: `${SITE}/apple-touch-icon.png`,
    },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = await getLang();
  const rtl = isRtl(lang);
  const s = uiStrings(lang);
  // les trois lectures partent en même temps : la page n'attend que la plus lente
  const [count, account, slider] = await Promise.all([getPublishedCount(), getAccount(), getSliderSettings()]);
  // nombre de recettes du pied de page : toujours celui des recettes publiées
  const footer = { ...s, "footer.tagline": s["footer.tagline"].replace("{n}", count ? String(count) : "Des") };
  const season = slider ? ((lang === "he" ? slider.label_he : slider.label_fr) || slider.label_fr) : "";
  return (
    <html lang={lang} dir={rtl ? "rtl" : "ltr"}>
      <head>
        {/* fond crème dès la première image, même sur un appareil en mode sombre */}
        <meta name="color-scheme" content="light" />
        <style dangerouslySetInnerHTML={{ __html: "html{background:#fcf9f4}" }} />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#c2561a" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Hannoun's" />
        {SPLASH_SIZES.map(([w, h, r]) => (
          <link
            key={`${w}x${h}x${r}`}
            rel="apple-touch-startup-image"
            href={`/splash/${w * r}x${h * r}.png`}
            media={`(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)`}
          />
        ))}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          id="gfonts"
          suppressHydrationWarning
          href={`https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Geist:wght@400;500;600${rtl ? "&family=Heebo:wght@400;500;600;700" : ""}&display=swap`}
          rel="stylesheet"
          media="print"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: "(function(){var l=document.getElementById('gfonts');if(!l)return;if(l.sheet){l.media='all'}else{l.addEventListener('load',function(){l.media='all'})}})()",
          }}
        />
        <noscript>
          <link
            href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Geist:wght@400;500;600&display=swap"
            rel="stylesheet"
          />
        </noscript>
      </head>
      <body>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <LangProvider lang={lang}>
        <SiteHeader
          lang={lang}
          s={season ? { ...s, "season.pourim": season } : s}
          seasonHref={slider?.category ? `/categories/${slider.category}` : "/categories"}
          account={account ? { name: account.name, email: account.email, role: account.role, avatar: account.avatar } : null}
        />
        {children}
        <SiteFooter s={footer} />
        <Fab label={s["search.placeholder"]} />
        <AddToHome lang={lang} />
        <LangGate skip={!!account} />
        <Tour lang={lang === "he" ? "he" : "fr"} auto={!account} />
        <Tracker lang={lang} loggedIn={!!account} disabled={isAdmin(account)} />
        </LangProvider>
      </body>
    </html>
  );
}
