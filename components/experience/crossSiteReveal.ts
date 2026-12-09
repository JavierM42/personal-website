import type { LensOrigin } from "./usePreviewLens";

/**
 * Switching between the two sites loads a new document (they use different
 * routers), so the reveal is a cross-document view transition: the page
 * that's leaving stores where the new one should grow from, and the
 * arriving page, through crossSiteRevealHead, grows in a circle from there.
 * Browsers without cross-document view transitions (Firefox) just navigate.
 */
const STORAGE_KEY = "cross-site-reveal";

/**
 * Goes to the other site, which grows in from where `getOrigin` says.
 * `onReturn` runs if the browser's back button restores this page as it was.
 */
export const navigateWithReveal = (
  url: string,
  getOrigin: () => LensOrigin,
  onReturn?: () => void,
) => {
  const store = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(getOrigin()));
    } catch {
      // No storage: the new page just appears
    }
  };
  store();
  // The preview keeps growing until the old page is captured: store it again then
  window.addEventListener("pageswap", store, { once: true });
  if (onReturn) {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      window.removeEventListener("pageshow", onPageShow);
      onReturn();
    };
    window.addEventListener("pageshow", onPageShow);
  }
  window.location.assign(url);
};

/** For both sites' <head>, so it's in place before the first frame */
export const crossSiteRevealHead = {
  style: `@view-transition { navigation: auto; }
::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }`,
  script: `addEventListener("pagereveal", function (event) {
  var transition = event.viewTransition;
  if (!transition) return;
  var origin = null;
  try {
    origin = JSON.parse(sessionStorage.getItem("${STORAGE_KEY}") || "null");
    sessionStorage.removeItem("${STORAGE_KEY}");
  } catch (error) {}
  // Only switches between the sites grow in; other navigations stay instant
  if (!origin || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    transition.skipTransition();
    return;
  }
  transition.ready.then(function () {
    var at = " at " + origin.x + "px " + origin.y + "px)";
    var farthestCorner = Math.hypot(
      Math.max(origin.x, innerWidth - origin.x),
      Math.max(origin.y, innerHeight - origin.y)
    );
    document.documentElement.animate(
      { clipPath: ["circle(" + origin.radius + "px" + at, "circle(" + farthestCorner + "px" + at] },
      { duration: 700, easing: "cubic-bezier(0.3, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
});`,
};
