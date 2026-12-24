import type { Metadata, Viewport } from "next";
import { League_Gothic, Libre_Franklin } from "next/font/google";
import { Providers } from "@/components/layout/providers";
import { Navbar } from "@/components/layout/navbar";
import { VisitorBanner } from "@/components/layout/visitor-banner";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const leagueGothic = League_Gothic({ variable: "--font-league", subsets: ["latin", "latin-ext"] });
const libreFranklin = Libre_Franklin({ variable: "--font-franklin", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "MovieCard, le film de ce soir et sa carte",
  description:
    "Un film tiré au sort parmi 341 classiques du cinéma mondial, et une carte à collectionner pour chaque film vu.",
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
  openGraph: { type: "website", images: [{ url: "/partage.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#4b1622",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${leagueGothic.variable} ${libreFranklin.variable}`}>
      <body className="antialiased min-h-dvh flex flex-col pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:pb-0">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:px-4 focus:py-2 focus:text-ink"
        >
          Aller au contenu
        </a>
        <Providers>
          <Navbar />
          <VisitorBanner />
          <main id="contenu" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
