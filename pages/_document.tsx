import { Head, Html, Main, NextScript } from "next/document";
import { crossSiteRevealHead } from "../components/experience/crossSiteReveal";

// Pages router (/no-ai) document. Sets the lang that next.config.js's
// i18n setting used to provide.
export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* The switch from the AI site grows in, see crossSiteReveal */}
        <style
          dangerouslySetInnerHTML={{ __html: crossSiteRevealHead.style }}
        />
        <script
          dangerouslySetInnerHTML={{ __html: crossSiteRevealHead.script }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
