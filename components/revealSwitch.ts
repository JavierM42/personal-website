import { flushSync } from "react-dom";

/** Where a switch grows from, as a circle, in viewport coordinates */
export type RevealOrigin = { x: number; y: number; radius: number };

/**
 * Runs `update`, revealing its result in a circle that grows from `origin`
 * to fill the screen, with a view transition. Without an origin, view
 * transitions or with reduced motion, it just runs `update`.
 *
 * `update` must change the DOM synchronously: it runs inside flushSync, so
 * React state updates in it are applied before the new page is captured.
 */
export const revealSwitch = (
  update: () => void,
  origin?: RevealOrigin,
): Promise<void> => {
  const run = () => flushSync(update);
  const root = document.documentElement;
  if (
    !origin ||
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    run();
    return Promise.resolve();
  }

  // Color transitions are off so the new page is captured in its end colors
  root.classList.add("no-transitions");
  const transition = document.startViewTransition(run);
  transition.ready.then(() => {
    const { x, y, radius } = origin;
    const farthestCorner = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    root.animate(
      {
        clipPath: [
          `circle(${radius}px at ${x}px ${y}px)`,
          `circle(${farthestCorner}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 550,
        easing: "cubic-bezier(0.3, 0, 0.2, 1)",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  });
  return transition.finished.finally(() =>
    root.classList.remove("no-transitions"),
  );
};
