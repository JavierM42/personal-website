import { RefObject, useEffect, useState } from "react";

/**
 * Whether the element's top edge has scrolled up past a line `topOffset`
 * pixels below the top of the viewport, such as the bottom edge of a fixed
 * nav bar. True as soon as the element starts going under the line.
 */
export const useScrolledPast = (
  ref: RefObject<HTMLElement | null>,
  topOffset: number
) => {
  const [isScrolledPast, setIsScrolledPast] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) =>
        setIsScrolledPast(entry.boundingClientRect.top < topOffset),
      {
        rootMargin: `-${topOffset}px 0px 0px 0px`,
        // Fires when the element starts and stops being fully below the line
        threshold: 1,
      }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, topOffset]);

  return isScrolledPast;
};
