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
import "./globals.css";

export const metadata: Metadata = {
  title: "Javier Morales",
  description:
    "I'm Javi, a software engineer with a passion for great user experiences.",
  icons: { icon: "/favicon/favicon.svg" },
  manifest: "/favicon/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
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
