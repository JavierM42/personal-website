import type { Metadata } from "next";
import { PostList } from "../../components/home/blog_posts/PostList";
import { posts } from "../../components/home/blog_posts/posts";
import { ListPage } from "../../components/ListPage";

export const metadata: Metadata = {
  title: "Blog",
  description: "Posts about CSS, React, Tailwind and how I work.",
  alternates: { canonical: "/blog" },
  openGraph: {
    url: "/blog",
    siteName: "Javier Morales",
    images: "/opengraph-image",
  },
};

export default function Page() {
  return (
    <ListPage
      heading="Blog"
      intro="Posts about CSS, React, Tailwind and how I work."
    >
      <PostList posts={posts} hasFilters isSingleColumn />
    </ListPage>
  );
}
