import type { Metadata, Viewport } from "next";
import { Roboto, Roboto_Flex } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { DESC, SITE, TITLE, siteLd } from "@/lib/seo";
import { THEME_SCRIPT, tokenCss } from "@/lib/theme";
import { getContent } from "@/lib/content";
import { ContentProvider } from "@/components/ContentProvider";
import "./tokens.css";
import "./globals.css";

// Roboto for text and UI; Roboto Flex (variable, set at 800–900) only for the hero headline and footer wordmark.
// next/font self-hosts both at build time (no request to Google from the browser) with metric-matched fallbacks.
// Only the latin subset is preloaded; the other subsets (latin-ext carries the rupee sign) are still declared with
// unicode-range and download on demand. The earlier brand files stay in app/fonts but are not loaded.
const roboto = Roboto({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const robotoFlex = Roboto_Flex({ subsets: ["latin"], variable: "--font-display", display: "optional" }); // optional: never shifts the hero after load

const GA = process.env.NEXT_PUBLIC_GA_ID;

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
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};


export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  return (
    <html lang="en-IN" className={`${roboto.variable} ${robotoFlex.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: flag JS (hero intro pre-states) and apply the saved/OS theme, so neither flashes. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: tokenCss(content.theme, content.typography) }} />
        <JsonLd data={siteLd(content)} />
      </head>
      <body>
        <a href="#main" className="sr-only z-[100] rounded-lg bg-accent px-4 py-2 font-medium text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <ContentProvider value={content}>
        <Providers>
          <Navbar />
          {children}
          <Footer />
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
