import type { Metadata } from "next";
import CssRecursionBlogPost from "./CssRecursionBlogPost";

export const metadata: Metadata = {
  title: "Recursion in CSS: The Corner Hit Timer Experiment | Javier Morales",
  description: "Can we calculate the Greatest Common Divisor of two integers with CSS?",
  authors: [{ name: "Javier Morales" }],
  openGraph: {
    title: "Recursion in CSS: The Corner Hit Timer Experiment",
    description: "Can we calculate the Greatest Common Divisor of two integers with CSS?",
    images: "https://javiermorales.dev/blog/dvd/image.png",
    videos: "https://javiermorales.dev/blog/dvd/video.mp4",
  },
};

export default function Page() {
  return <CssRecursionBlogPost />;
}
