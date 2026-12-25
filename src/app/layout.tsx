import type { Metadata, Viewport } from "next";
import { League_Gothic, Libre_Franklin } from "next/font/google";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LanguageProvider } from "@/lib/i18n/client";
import { getLanguage } from "@/lib/i18n/server";
import { isSignedIn } from "@/lib/supabase/account";
import "./globals.css";

const leagueGothic = League_Gothic({ variable: "--font-league", subsets: ["latin", "latin-ext"] });
const libreFranklin = Libre_Franklin({ variable: "--font-franklin", subsets: ["latin", "latin-ext"] });

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getLanguage();
  return {
    title: t("MovieCard, le film de ce soir et sa carte", "MovieCard, tonight's film and its card"),
    description: t(
      "Un film tiré au sort parmi 341 classiques du cinéma mondial, et une carte à collectionner pour chaque film vu.",
      "A film picked at random from 341 classics of world cinema, and a card to collect for every film you watch.",
    ),
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "MovieCard",
    },
    icons: {
      icon: "/icons/icon.svg",
      apple: "/icons/icon.svg",
    },
    metadataBase: new URL("https://moviecard-seven.vercel.app"),
    openGraph: { type: "website", images: [{ url: lang === "fr" ? "/partage.jpg" : "/partage-en.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: "#4b1622",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [{ lang, t }, signedIn] = await Promise.all([getLanguage(), isSignedIn()]);
  return (
    <html lang={lang} className={`${leagueGothic.variable} ${libreFranklin.variable}`}>
      <body className="antialiased min-h-dvh flex flex-col pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:pb-0">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:px-4 focus:py-2 focus:text-ink"
        >
          {t("Aller au contenu", "Skip to content")}
        </a>
        <LanguageProvider lang={lang}>
          <Navbar signedIn={signedIn} />
          <main id="contenu" className="flex-1">
            {children}
          </main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
