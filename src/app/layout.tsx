import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight, Fragment_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import "./cs.css";
import "./sq.css";
import "./lb.css";
import { site } from "@/lib/site";
import { ExperienceProvider } from "@/components/providers/Experience";
import { SqHeader } from "@/components/sq/Header";
import { SqFooter } from "@/components/sq/Footer";
import { Reveals } from "@/components/sq/Reveals";

/* Sans for UI and card titles, a book serif for statements, a mono for labels. */
const display = Inter({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const mono = Fragment_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const grotesk = Inter_Tight({
  variable: "--font-lb-face",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const serif = Newsreader({
  variable: "--font-serif-face",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "MBS Ventures — A group of thirteen operating companies",
    template: "%s — MBS Ventures",
  },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    url: site.url,
    title: "MBS Ventures",
    description: site.description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: "MBS Ventures", description: site.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f0ede8",
  colorScheme: "light",
};

/** Runs before paint: enables JS-only styles and skips the intro on repeat views / reduced motion. */
const boot = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('mbs-intro')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('intro-skip');}}catch(e){}})();`;

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  description: site.description,
  areaServed: ["IN", "US", "AU"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${display.variable} ${mono.variable} ${serif.variable} ${grotesk.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body>
        <a href="#main" className="sq-skip">
          Skip to content
        </a>
        <ExperienceProvider>
          <SqHeader />
          <main id="main" tabIndex={-1} className="sq-page outline-none">
            {children}
          </main>
          <SqFooter />
          <Reveals />
        </ExperienceProvider>
      </body>
    </html>
  );
}
