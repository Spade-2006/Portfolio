

import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Dancing_Script,
  Geist_Mono,
  Plus_Jakarta_Sans,
  Syne,
} from "next/font/google";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { CustomCursor } from "@/components/ui/custom-cursor";
import { Navbar, SmoothScrollProvider } from "@/components/layout";
import { AmbientBackground } from "@/components/background";
import { CinematicIntro } from "@/components/intro";
import { siteConfig } from "@/config";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-serif-editorial",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

const dancingScriptCursive = Dancing_Script({
  variable: "--font-cursive-script",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const syneDisplay = Syne({
  variable: "--font-display-syne",
  weight: ["600", "700", "800"],
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF4E6" },
    { media: "(prefers-color-scheme: dark)", color: "#1C1410" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.author.name, url: siteConfig.url }],
  creator: siteConfig.author.name,
  keywords: [
    "Satyansh Acharya",
    "Portfolio",
    "Full-Stack Developer",
    "Software Engineer",
    "Next.js",
    "React",
    "TypeScript",
  ],
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Satyansh Acharya — Software Engineer & Developer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    creator: `@${siteConfig.name.replace(/\s+/g, "")}`,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Satyansh Acharya — Software Engineer & Developer Portfolio",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// Inline script to prevent theme flash (FOUC) before hydration
const themeScript = `
(function() {
  try {
    var stored = localStorage.getItem('${siteConfig.themeStorageKey}');
    var isDark = false;
    if (stored === 'dark') {
      isDark = true;
    } else if (stored === 'system' || !stored) {
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${cormorantGaramond.variable} ${dancingScriptCursive.variable} ${geistMono.variable} ${syneDisplay.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans flex flex-col relative">
        <ThemeProvider defaultTheme={siteConfig.defaultTheme}>
          <CinematicIntro />
          <SmoothScrollProvider>
            <CustomCursor />
            <AmbientBackground />
            <Navbar />
            <div className="relative z-10 flex-1 flex flex-col">{children}</div>
          </SmoothScrollProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
