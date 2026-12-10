import { useReducedMotion } from "framer-motion";
import { useEffect } from "react";

/** How close, as a share of the screen's height, a scroll must end to a section to glide on to it */
const REACH = 0.18;

/**
 * Proximity snapping for the sections after the hero: a scroll that ends
 * just short of a section's top, in the direction it was going, glides on
 * to it, so the heading lands under the nav bar. Anywhere else it stays.
 *
 * CSS proximity snapping does this too, but also pulls back a scroll that
 * leaves a section's top by a little, so reading on slowly feels stuck.
 * Sections are marked with data-snap-section, aligned to their scroll
 * margin.
 */
export const useSectionSnap = () => {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let lastY = window.scrollY;
    let isGliding = false;
    let timeout = 0;

    const settle = () => {
      const y = window.scrollY;
      const direction = Math.sign(y - lastY);
      lastY = y;
      if (isGliding) {
        isGliding = false;
        return;
      }
      if (!direction) return;

      const reach = window.innerHeight * REACH;
      const sections = document.querySelectorAll<HTMLElement>(
        "[data-snap-section]",
      );
      for (const section of sections) {
        const margin = parseFloat(getComputedStyle(section).scrollMarginTop);
        const top = section.getBoundingClientRect().top - margin;
        // Ahead of the scroll and within reach
        if (top * direction > 1 && Math.abs(top) < reach) {
          isGliding = true;
          window.scrollTo({
            top: y + top,
            behavior: shouldReduceMotion ? "instant" : "smooth",
          });
          return;
        }
      }
    };

    // Where scrollend isn't supported, a pause in scrolling stands in
    const hasScrollEnd = "onscrollend" in window;
    const onScroll = () => {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(settle, 150);
    };

    if (hasScrollEnd) window.addEventListener("scrollend", settle);
    else window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scrollend", settle);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timeout);
    };
  }, [shouldReduceMotion]);
};
