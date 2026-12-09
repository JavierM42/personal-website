import type { Metadata } from "next";
import DvdBlogPost from "./DvdBlogPost";

export const metadata: Metadata = {
  title: "CSS-only DVD Screensaver animation | Javier Morales",
  description: "An in-depth look at how I created a DVD screensaver animation without any Javascript, presented with dynamic examples and code snippets.",
  authors: [{ name: "Javier Morales" }],
  openGraph: {
    title: "CSS-only DVD Screensaver animation",
    description: "An in-depth look at how I created a DVD screensaver animation without any Javascript, presented with dynamic examples and code snippets.",
    images: "https://javiermorales.dev/blog/dvd/image.png",
    videos: "https://javiermorales.dev/blog/dvd/video.mp4",
  },
};

export default function Page() {
  return <DvdBlogPost />;
}
