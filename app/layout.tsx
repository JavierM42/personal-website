import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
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
