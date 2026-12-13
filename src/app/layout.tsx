import type { Metadata, Viewport } from "next";
import "@fontsource/shippori-mincho-b1/500.css";
import "@fontsource/shippori-mincho-b1/700.css";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { site } from "@/data/content";
import { introBootScript } from "@/lib/intro";
import InlineScript from "@/components/InlineScript";

export const metadata: Metadata = {
  title: `${site.name} — ${site.role}`,
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    images: ["/og-image.png"],
    type: "website",
  },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#0d0c0b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The boot script adds classes to <html> before hydration.
    <html lang="en" suppressHydrationWarning>
      <head>
        <InlineScript html={introBootScript} />
        <noscript>
          <style>{`.intro{display:none}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
