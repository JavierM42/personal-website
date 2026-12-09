import classNames from "classnames";
import { motion, useReducedMotion } from "framer-motion";
import { FC } from "react";

// Claude Code logo path from Simple Icons (CC0, https://simpleicons.org/?q=claude+code)
const CLAUDE_CODE_PATH =
  "M21 10.5h3v3h-3v3h-1.5v3H18v-3h-1.5v3H15v-3H9v3H7.5v-3H6v3H4.5v-3H3v-3H0v-3h3v-6h18Zm-15 0h1.5v-3H6Zm10.5 0H18v-3h-1.5z";

type Props = {
  /** Draws a ban line across the logo */
  banned?: boolean;
  className?: string;
  /** Class for the gap around the ban line: match the background behind the logo */
  gapClassName?: string;
};

export const ClaudeCodeLogo: FC<Props> = ({
  banned = false,
  className,
  gapClassName = "stroke-white",
}) => {
  const shouldReduceMotion = useReducedMotion();
  const line = {
    initial: false,
    animate: { pathLength: banned ? 1 : 0, opacity: banned ? 1 : 0 },
    transition: shouldReduceMotion
      ? { duration: 0 }
      : { duration: 0.25, ease: "easeOut" as const },
  };

  return (
    <svg
      viewBox="-2 -2 28 28"
      className={className}
      fill="currentColor"
      strokeLinecap="round"
      aria-hidden
    >
      {/* Pixel art: keep the edges sharp */}
      <path d={CLAUDE_CODE_PATH} shapeRendering="crispEdges" />
      <motion.line
        x1="1"
        y1="23"
        x2="23"
        y2="1"
        strokeWidth="5"
        className={gapClassName}
        {...line}
      />
      <motion.line
        x1="1"
        y1="23"
        x2="23"
        y2="1"
        strokeWidth="2"
        className={classNames("stroke-current")}
        {...line}
      />
    </svg>
  );
};
