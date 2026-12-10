import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { FC, useEffect } from "react";

/** How long to wait for a scroll before nudging the arrow */
const NUDGE_DELAY_MS = 4000;

type Props = {
  onClick: () => void;
};

/** Primary call to action under the hero: scrolls on to the content */
export const StartButton: FC<Props> = ({ onClick }) => {
  const shouldReduceMotion = useReducedMotion();
  const arrow = useAnimationControls();

  useEffect(() => {
    if (shouldReduceMotion) return;

    const timeout = window.setTimeout(() => {
      if (window.scrollY > 0) return;
      arrow.start({
        y: [0, 5, 0],
        transition: {
          duration: 0.6,
          ease: "easeInOut",
          repeat: 1,
          repeatDelay: 0.15,
        },
      });
    }, NUDGE_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, [arrow, shouldReduceMotion]);

  return (
    // start-button: the space theme makes it a launch button (app/globals.css)
    <button
      type="button"
      onClick={onClick}
      className="start-button inline-flex items-center gap-2 h-12 pl-7 pr-6 text-lg rounded-full bg-neutral-900 text-neutral-50 hover:bg-neutral-700 active:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300 dark:active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100"
    >
      Start
      <motion.svg
        animate={arrow}
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M12 5v14M5 12l7 7 7-7" />
      </motion.svg>
    </button>
  );
};
