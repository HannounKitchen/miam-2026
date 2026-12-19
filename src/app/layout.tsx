import type { Metadata } from "next";
import "./globals.css";
import { getLang, isRtl, uiStrings } from "@/lib/i18n";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Fab from "@/components/Fab";
import AddToHome from "@/components/AddToHome";
import { getAccount } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Hannoun's Kitchen — Recettes de cuisine familiale",
  description:
    "Le meilleur des savoirs familiaux et professionnels. Recettes de cuisine française, séfarade, ashkénaze et du Moyen-Orient.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = await getLang();
  const rtl = isRtl(lang);
  const s = uiStrings(lang);
  const account = await getAccount();
  return (
    <html lang={lang} dir={rtl ? "rtl" : "ltr"}>
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#c2561a" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Hannoun's" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Geist:wght@400;500;600&family=Frank+Ruhl+Libre:wght@500;600;700&family=Heebo:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SiteHeader
          lang={lang}
          s={s}
          account={account ? { name: account.name, email: account.email, role: account.role } : null}
        />
        {children}
        <SiteFooter s={s} />
        <Fab label={s["fab.add"]} />
        <AddToHome lang={lang} />
      </body>
    </html>
  );
}
