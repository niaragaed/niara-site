import type { Metadata } from "next";
import { headers } from "next/headers";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { cookieToInitialState } from "wagmi";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { NewDocumentLinks } from "@/components/NewDocumentLinks";
import { NiaOrbButton } from "@/components/NiaOrbButton";
import { NiaOrbIcon } from "@/components/ui/NiaOrbIcon";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { FollowLanguage, LanguageProvider } from "@/context/LanguageContext";
import { dictionaryOf } from "@/lib/i18n/dictionaries";
import { languageInfo } from "@/lib/i18n/languages";
import { getDict, getLang } from "@/lib/i18n/server";
import { ORB_WHATSAPP_URL } from "@/lib/landing/orb-link";
import { TRADINGVIEW_TICKER } from "@/lib/landing/tradingview";
import { config } from "@/lib/web3/config";
import { Providers } from "./providers";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const metadata: Metadata = {
  title: "Niara",
  // Tab icons: transparent mark, dark for light tab bars and light for dark ones.
  // Source: public/icons (see public/icons/README.md).
  icons: {
    icon: [
      { url: "/icons/icon-dark-mark-16.png", sizes: "16x16", type: "image/png", media: "(prefers-color-scheme: light)" },
      { url: "/icons/icon-dark-mark-32.png", sizes: "32x32", type: "image/png", media: "(prefers-color-scheme: light)" },
      { url: "/icons/icon-light-mark-16.png", sizes: "16x16", type: "image/png", media: "(prefers-color-scheme: dark)" },
      { url: "/icons/icon-light-mark-32.png", sizes: "32x32", type: "image/png", media: "(prefers-color-scheme: dark)" },
    ],
    apple: [{ url: "/icons/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return { ...metadata, description: (await getDict()).common.siteDescription };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLang();
  // Next 16: headers() is async, so it must be awaited.
  const initialState = cookieToInitialState(config, (await headers()).get("cookie"));

  return (
    <html
      lang={languageInfo(lang).htmlLang}
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers initialState={initialState}>
          <LanguageProvider lang={lang}>
            <FollowLanguage />
            <CurrencyProvider>
              {TRADINGVIEW_TICKER && <NewDocumentLinks />}
              <AnnouncementBar />
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
              <NiaOrbButton url={ORB_WHATSAPP_URL} copy={dictionaryOf(lang).landing.orb}>
                <NiaOrbIcon className="h-[70%] w-[70%]" />
              </NiaOrbButton>
            </CurrencyProvider>
          </LanguageProvider>
        </Providers>
      </body>
    </html>
  );
}
