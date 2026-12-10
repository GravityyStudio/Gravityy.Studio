import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HideOnApp from "@/components/HideOnApp";
import MotionProvider from "@/components/motion/MotionProvider";
import JsonLd from "@/components/JsonLd";
import { LogoSprite } from "@/components/ui/Logo";
import { DESC, SITE, TITLE, siteLd } from "@/lib/seo";
import { THEME_SCRIPT, tokenCss } from "@/lib/theme";
import { getContent } from "@/lib/content";
import { ContentProvider } from "@/components/ContentProvider";
import "./tokens.css";
import "./globals.css";

// Funnel Sans for text, Funnel Display (same family, cut for large sizes) for headings, JetBrains Mono for the
// small labels. All variable fonts from Google Fonts, self-hosted by next/font with metric-matched fallbacks.
const sans = Funnel_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Funnel_Display({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

// GA4. The env var wins; production falls back to the live property, previews and local dev send nothing.
const GA = process.env.NEXT_PUBLIC_GA_ID || (process.env.VERCEL_ENV === "production" ? "G-FCBXCYRXRR" : undefined);

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: "%s — Gravityy Studio" },
  description: DESC,
  applicationName: "Gravityy Studio",
  authors: [{ name: "Gravityy Studio", url: SITE }],
  creator: "Gravityy Studio",
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "Gravityy Studio", title: TITLE, description: DESC, locale: "en_IN" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1, "max-snippet": -1 } },
  // Google Search Console (HTML tag method). The file public/google0fe54e3539479fa4.html verifies too; keep both.
  verification: { google: "ei4G--Bp49sRKJeFQoyPYc9PEt5bWLVeVZqsSKO2E2A" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f5" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
  colorScheme: "light dark",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  return (
    <html lang="en-IN" className={`${sans.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: flag JS (hero intro pre-states) and apply the saved/OS theme, so neither flashes. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: tokenCss(content.theme, content.typography) }} />
        <JsonLd data={siteLd(content)} />
      </head>
      <body>
        <LogoSprite />
        <a
          href="#main"
          className="sr-only z-[100] rounded-lg bg-accent px-4 py-2 font-medium text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <ContentProvider value={content}>
          <Providers>
            <HideOnApp>
              <Navbar />
            </HideOnApp>
            <MotionProvider>{children}</MotionProvider>
            <HideOnApp>
              <Footer />
            </HideOnApp>
          </Providers>
        </ContentProvider>
        <Analytics />
        {GA && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
