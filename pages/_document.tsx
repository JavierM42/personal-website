import { Head, Html, Main, NextScript } from "next/document";

// Pages router (/no-ai) document. Sets the lang that next.config.js's
// i18n setting used to provide.
export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
