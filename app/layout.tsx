import type { Metadata, Viewport } from "next";
import {
  Architects_Daughter,
  Geist,
  Geist_Mono,
  Orbitron,
} from "next/font/google";
import { ReactNode } from "react";
import { crossSiteRevealHead } from "../components/experience/crossSiteReveal";
import { SiteAnalytics } from "../components/SiteAnalytics";
import { site } from "../lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · ${site.jobTitle}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    "Javier Morales",
    "software engineer",
    "frontend engineer",
    "React",
    "TypeScript",
    "design systems",
    "CSS",
    "portfolio",
  ],
  // Each page's own address, so copies under other URLs point here
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
    url: "./",
  },
  twitter: { card: "summary_large_image" },
  icons: {
    // The default theme's; useTheme switches the SVG along with the theme. The
    // PNG is for browsers without SVG favicons. /no-ai has its own, in /favicon
    icon: [
      { url: "/icons/minimal-48.png", type: "image/png", sizes: "48x48" },
      { url: "/icons/minimal.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  manifest: "/icons/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

// Self-hosted by next/font, as CSS variables for the theme in globals.css
const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
// Headings in the blueprint theme, see app/globals.css
const architectsDaughter = Architects_Daughter({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-architect",
  preload: false,
});
// Headings in the space theme
const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-space",
  preload: false,
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${architectsDaughter.variable} ${orbitron.variable}`}
    >
      <head>
        <style
          dangerouslySetInnerHTML={{ __html: crossSiteRevealHead.style }}
        />
        <script
          dangerouslySetInnerHTML={{ __html: crossSiteRevealHead.script }}
        />
      </head>
      <body>
        {children}
        <SiteAnalytics />
      </body>
    </html>
  );
}
