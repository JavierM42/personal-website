import type { Metadata } from "next";
import DvdBlogPost from "./DvdBlogPost";

export const metadata: Metadata = {
  title: "CSS-only DVD Screensaver animation",
  description:
    "An in-depth look at how I created a DVD screensaver animation without any Javascript, presented with dynamic examples and code snippets.",
  authors: [{ name: "Javier Morales" }],
  alternates: { canonical: "/blog/dvd" },
  openGraph: {
    type: "article",
    url: "/blog/dvd",
    authors: ["Javier Morales"],
    title: "CSS-only DVD Screensaver animation",
    description:
      "An in-depth look at how I created a DVD screensaver animation without any Javascript, presented with dynamic examples and code snippets.",
    images: "https://javiermorales.dev/blog/dvd/image.png",
    videos: "https://javiermorales.dev/blog/dvd/video.mp4",
  },
};

export default function Page() {
  return <DvdBlogPost />;
}
