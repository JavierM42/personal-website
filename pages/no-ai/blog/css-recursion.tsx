import BlogPost from "../../../no-ai/components/blog/BlogPost";
import SlideEight from "../../../no-ai/components/blog/css-recursion/slides/SlideEight";
import SlideEleven from "../../../no-ai/components/blog/css-recursion/slides/SlideEleven";
import SlideFive from "../../../no-ai/components/blog/css-recursion/slides/SlideFive";
import SlideFour from "../../../no-ai/components/blog/css-recursion/slides/SlideFour";
import SlideFourteen from "../../../no-ai/components/blog/css-recursion/slides/SlideFourteen";
import SlideNine from "../../../no-ai/components/blog/css-recursion/slides/SlideNine";
import SlideOne from "../../../no-ai/components/blog/css-recursion/slides/SlideOne";
import SlideSeven from "../../../no-ai/components/blog/css-recursion/slides/SlideSeven";
import SlideSix from "../../../no-ai/components/blog/css-recursion/slides/SlideSix";
import SlideTen from "../../../no-ai/components/blog/css-recursion/slides/SlideTen";
import SlideThirteen from "../../../no-ai/components/blog/css-recursion/slides/SlideThirteen";
import SlideThree from "../../../no-ai/components/blog/css-recursion/slides/SlideThree";
import SlideTwelve from "../../../no-ai/components/blog/css-recursion/slides/SlideTwelve";
import SlideTwo from "../../../no-ai/components/blog/css-recursion/slides/SlideTwo";

export default function CSSRecursionBlogPost() {
  return (
    <BlogPost
      title="Recursion in CSS: The Corner Hit Timer Experiment"
      description="Can we calculate the Greatest Common Divisor of two integers with CSS?"
      metaImage="https://javiermorales.dev/no-ai/blog/dvd/image.png"
      metaVideo="https://javiermorales.dev/no-ai/blog/dvd/video.mp4"
    >
      <SlideOne />
      <SlideTwo />
      <SlideThree />
      <SlideFour />
      <SlideFive />
      <SlideSix />
      <SlideSeven />
      <SlideEight />
      <SlideNine />
      <SlideTen />
      <SlideEleven />
      <SlideTwelve />
      <SlideThirteen />
      <SlideFourteen />
    </BlogPost>
  );
}
