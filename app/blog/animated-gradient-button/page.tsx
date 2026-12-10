import type { Metadata } from "next";
import AnimatedGradientButtonBlogPost from "./AnimatedGradientButtonBlogPost";

export const metadata: Metadata = {
  title: "CSS Animated Gradient Button",
  description:
    "A step-by-step walkthrough on how to create a CSS animated gradient button that reverses animation direction on hover.",
  authors: [{ name: "Javier Morales" }],
  alternates: { canonical: "/blog/animated-gradient-button" },
  openGraph: {
    type: "article",
    url: "/blog/animated-gradient-button",
    authors: ["Javier Morales"],
    title: "CSS Animated Gradient Button",
    description:
      "A step-by-step walkthrough on how to create a CSS animated gradient button that reverses animation direction on hover.",
    images: "https://javiermorales.dev/blog/animated-gradient-button/image.png",
  },
};

export default function Page() {
  return <AnimatedGradientButtonBlogPost />;
}
