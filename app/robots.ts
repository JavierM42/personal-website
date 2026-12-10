import type { MetadataRoute } from "next";
import { site } from "../lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /no-ai is the old site, kept as it was: the same content as this one,
    // so left out of search results in favor of it
    rules: { userAgent: "*", allow: "/", disallow: "/no-ai" },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
