import { RefObject, useEffect, useState } from "react";
import { NAV_HEIGHT } from "../../nav/NavSlot";

/**
 * Whether the page is on, or headed to, the content after the hero.
 *
 * The page snaps between the hero (the top) and the content (the hero's
 * bottom under the nav bar), so a scroll between the two always finishes in
 * the direction it's going. Following that direction moves things out of the
 * hero as soon as the scroll starts, both ways, rather than when it ends.
 */
export const useIsPastHero = (heroRef: RefObject<HTMLElement | null>) => {
  const [isPastHero, setIsPastHero] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const update = () => {
      const hero = heroRef.current;
      if (!hero) return;
      const scrollY = window.scrollY;
      const contentTop =
        hero.getBoundingClientRect().bottom + scrollY - NAV_HEIGHT;

      if (scrollY <= 0) setIsPastHero(false);
      else if (scrollY >= contentTop - 1) setIsPastHero(true);
      else if (scrollY !== lastScrollY) setIsPastHero(scrollY > lastScrollY);

      lastScrollY = scrollY;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [heroRef]);

  return isPastHero;
};
