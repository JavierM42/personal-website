"use client";

import { Analytics } from "@vercel/analytics/next";

/** Page views, except the site loaded as a preview in the other site's iframe */
export const SiteAnalytics = () => (
  <Analytics
    beforeSend={(event) => (window.self === window.top ? event : null)}
  />
);
