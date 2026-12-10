import { useEffect, useState } from "react";

/** How long without a scroll counts as settled, where there's no scrollend */
const SETTLE_MS = 80;
/**
 * Close enough to the top, as a share of the window's height (the hero's),
 * that the rest of the scroll is too little to throw them off
 */
const NEAR_TOP = 0.44;

/**
 * `isAway`, but coming back only once the page is most of the way back. The toggles
 * fly back into the hero; while the page still scrolls up, the hero moves
 * under them as they go, and they'd overshoot it. Leaving is at once.
 */
export const useReturnWhenSettled = (isAway: boolean) => {
  const [isStillAway, setIsStillAway] = useState(isAway);

  useEffect(() => {
    if (isAway) {
      setIsStillAway(true);
      return;
    }
    let timer = 0;
    const settle = () => {
      window.clearTimeout(timer);
      setIsStillAway(false);
    };
    const wait = () => {
      if (window.scrollY <= window.innerHeight * NEAR_TOP) return settle();
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, SETTLE_MS);
    };
    wait();
    window.addEventListener("scroll", wait, { passive: true });
    window.addEventListener("scrollend", settle);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", wait);
      window.removeEventListener("scrollend", settle);
    };
  }, [isAway]);

  return isStillAway;
};
