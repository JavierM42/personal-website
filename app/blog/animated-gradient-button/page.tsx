import type { Metadata } from "next";
import AnimatedGradientButtonBlogPost from "./AnimatedGradientButtonBlogPost";

export const metadata: Metadata = {
  title: "CSS Animated Gradient Button | Javier Morales",
  description: "A step-by-step walkthrough on how to create a CSS animated gradient button that reverses animation direction on hover.",
  authors: [{ name: "Javier Morales" }],
  openGraph: {
    title: "CSS Animated Gradient Button",
    description: "A step-by-step walkthrough on how to create a CSS animated gradient button that reverses animation direction on hover.",
    images: "https://javiermorales.dev/blog/animated-gradient-button/image.png",
  },
};

export default function Page() {
  return <AnimatedGradientButtonBlogPost />;
}
