import type { Metadata, Viewport } from "next";
import { Zilla_Slab, Inter, DM_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import GlobalHeader from "@/components/layout/GlobalHeader";
import GlobalFooter from "@/components/layout/GlobalFooter";
import LocationsProvider from "@/components/layout/LocationsProvider";
import PublicOnly from "@/components/layout/PublicOnly";
import GlobalBanner from "@/components/layout/GlobalBanner";
import ChatBot from "@/components/chat/ChatBotLazy";
import KonamiCode from "@/components/ui/KonamiCode";
import TabTitleInactivity from "@/components/ui/TabTitleInactivity";
import ScrollProgressBar from "@/components/ui/ScrollProgressBar";
import BackToTop from "@/components/ui/BackToTop";
import { sanityClient } from "@/lib/sanity/client";
import { activeSeasonalThemeQuery, chatFaqsQuery, globalConfigQuery } from "@/lib/sanity/queries";
import type { SeasonalTheme, GlobalConfig } from "@/types";
import type { ChatFaq } from "@/lib/chatbot";
import { getLocations } from "@/lib/sanity/locations";
import { chicagoNow, dateKey, isLateNight } from "@/lib/hours";
import { IS_PRODUCTION_DEPLOY, SITE_URL } from "@/lib/site";

const zillaSlab = Zilla_Slab({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-zilla-slab",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const wooderson = localFont({
  src: "../fonts/wooderson-crisp.otf",
  variable: "--font-wooderson",
  display: "swap",
  weight: "400",
});

// TODO: American Typewriter (brand tag / label face).
// Drop AmericanTypewriter-Medium.ttf into src/fonts/, then uncomment:
// const americanTypewriter = localFont({
//   src: "../fonts/AmericanTypewriter-Medium.ttf",
//   variable: "--font-american-typewriter",
//   display: "swap",
//   weight: "500",
// });
// Add ${americanTypewriter.variable} to the html className below,
// and update --font-tag in globals.css to var(--font-american-typewriter).

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ede8df",
};

export const metadata: Metadata = {
  title: {
    template: "%s | Hop Yard Ale Works",
    default: "Hop Yard Ale Works — Great Beer, Great Pizza, Great Company",
  },
  description:
    "Hop Yard Ale Works is a craft brewery and taproom with two Wisconsin locations: Appleton and Menomonee Falls. Small-batch beers, wood-fired pizza, and great company.",
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "./",
  },
  openGraph: {
    siteName: "Hop Yard Ale Works",
    type: "website",
    locale: "en_US",
    url: "./",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: IS_PRODUCTION_DEPLOY
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export const revalidate = 3600; // GlobalConfig revalidates daily-ish from layout

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch global data server-side
  const [activeTheme, globalConfig, chatFaqs, locations] = await Promise.all([
    sanityClient
      .fetch<SeasonalTheme | null>(activeSeasonalThemeQuery, { today: dateKey(chicagoNow()) })
      .catch(() => null),
    sanityClient
      .fetch<GlobalConfig | null>(globalConfigQuery)
      .catch(() => null),
    sanityClient
      .fetch<ChatFaq[]>(chatFaqsQuery)
      .catch(() => [] as ChatFaq[]),
    getLocations(),
  ]);

  // The announcement in Site settings wins over a seasonal theme's message.
  const announcement = globalConfig?.globalBanner;
  const banner =
    announcement?.isActive && announcement.text
      ? { text: announcement.text, linkUrl: announcement.linkUrl }
      : activeTheme?.bannerMessage
        ? { text: activeTheme.bannerMessage, linkUrl: activeTheme.bannerLinkUrl }
        : null;

  const themeAttr =
    activeTheme?.accentPalette && activeTheme.accentPalette !== "default"
      ? activeTheme.accentPalette
      : undefined;

  const lateNight = isLateNight();

  return (
    <html
      lang="en"
      className={`${zillaSlab.variable} ${inter.variable} ${wooderson.variable} ${dmMono.variable}`}
      {...(themeAttr ? { "data-theme": themeAttr } : {})}
    >
      <body className="flex min-h-screen flex-col" style={{ fontFamily: "var(--font-body)" }}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
          style={{ backgroundColor: "var(--color-ink)", color: "#fff" }}
        >
          Skip to main content
        </a>
        <LocationsProvider locations={locations}>
          <PublicOnly>
            {banner && <GlobalBanner message={banner.text} linkUrl={banner.linkUrl ?? undefined} />}
            <GlobalHeader activeTheme={activeTheme} />
          </PublicOnly>
          <main id="main-content" className="flex-1">{children}</main>
          <PublicOnly>
            <GlobalFooter config={globalConfig} />
        {lateNight && (
          <p
            className="fixed bottom-0 left-0 right-0 text-center text-xs py-1.5 pointer-events-none z-40"
            style={{ backgroundColor: "var(--color-ink)", color: "rgba(255,255,255,0.72)" }}
          >
            You&apos;re up late. So is the dough.
          </p>
        )}
            <ChatBot faqs={chatFaqs} />
            <KonamiCode />
            <TabTitleInactivity />
            <ScrollProgressBar />
            <BackToTop />
          </PublicOnly>
        </LocationsProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
