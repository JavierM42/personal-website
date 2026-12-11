import type { MetadataRoute } from "next";
import { posts } from "../components/home/blog_posts/posts";
import { site } from "../lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Posts on this site; the others are on their publishers' sitemaps
  const ownPosts = posts
    .filter(({ url }) => url.startsWith("/"))
    .map(({ url }) => ({
      url: `${site.url}${url}`,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    }));

  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/blog`, changeFrequency: "monthly", priority: 0.7 },
    {
      url: `${site.url}/open-source`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${site.url}${site.resume}`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...ownPosts,
  ];
}
