import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./cs.css";
import { site } from "@/lib/site";
import { ExperienceProvider } from "@/components/providers/Experience";
import { Header } from "@/components/nav/Header";
import { Footer } from "@/components/nav/Footer";

/* Clear Street renders a licensed face (Reyhan) that cannot be redistributed;
   Inter 400/500 is the closest openly licensed grotesk in width and x-height. */
const display = Inter({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["400", "500"],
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
  themeColor: "#2e21de",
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
    <html lang="en-IN" className={`${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body>
        <ExperienceProvider>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
        </ExperienceProvider>
      </body>
    </html>
  );
}
