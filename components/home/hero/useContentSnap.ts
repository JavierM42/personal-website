import { RefObject, useEffect } from "react";
import { NAV_HEIGHT } from "../../nav/NavSlot";

/**
 * Loosens the page's scroll snapping once it's past the hero.
 *
 * Between the hero and the content, a scroll always finishes on one of the
 * two (mandatory snapping). Past the hero, each section is a snap point the
 * scroll only settles on if it ends near one (proximity snapping), so
 * reading through the content isn't pulled around. See data-snap in
 * app/globals.css.
 */
export const useContentSnap = (heroRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const root = document.documentElement;

    const update = () => {
      const hero = heroRef.current;
      if (!hero) return;
      const contentTop =
        hero.getBoundingClientRect().bottom + window.scrollY - NAV_HEIGHT;
      if (window.scrollY >= contentTop - 1) root.dataset.snap = "proximity";
      else delete root.dataset.snap;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      delete root.dataset.snap;
    };
  }, [heroRef]);
};
