import { motion, useReducedMotion } from "framer-motion";
import { FC } from "react";
import { ColorScheme } from "./useColorScheme";

type Props = {
  colorScheme: ColorScheme;
  className?: string;
};

/** Sun in light mode, moon in dark mode, with an animated transition */
export const ColorSchemeIcon: FC<Props> = ({ colorScheme, className }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.svg
      viewBox="0 0 40 40"
      strokeWidth="2.5"
      className={className}
      strokeLinecap="round"
      animate={colorScheme}
      fill="none"
    >
      <motion.circle
        r={10}
        cx="20"
        cy="20"
        fill="none"
        // framer-motion writes r as a CSS property, which needs a unit
        variants={{
          light: { r: "10px" },
          dark: { r: "19px" },
        }}
        transition={shouldReduceMotion ? { duration: 0 } : undefined}
      />
      <motion.path
        d="M19,1.25 a 14 19 0 0 1 0 37.5"
        variants={{
          light: { opacity: 0 },
          dark: { opacity: 1 },
        }}
        transition={shouldReduceMotion ? { duration: 0 } : undefined}
      />
      <motion.line
        x1="20"
        x2="20"
        y1="7"
        y2="1"
        variants={{
          light: { opacity: 1 },
          dark: { opacity: 0 },
        }}
        transition={shouldReduceMotion ? { duration: 0 } : undefined}
      />
      <motion.line
        x1="10.5"
        x2="7"
        y1="10.5"
        y2="7"
        variants={{
          light: { opacity: 1 },
          dark: { opacity: 0 },
        }}
        transition={shouldReduceMotion ? { duration: 0 } : undefined}
      />
      <motion.line
        x1="7"
        x2="1"
        y1="20"
        y2="20"
        variants={{
          light: { opacity: 1 },
          dark: { opacity: 0 },
        }}
        transition={shouldReduceMotion ? { duration: 0 } : undefined}
      />
      <motion.line
        x1="10.5"
        x2="7"
        y1="29.5"
        y2="33"
        variants={{
          light: { opacity: 1 },
          dark: { opacity: 0 },
        }}
        transition={shouldReduceMotion ? { duration: 0 } : undefined}
      />
      <motion.line
        x1="20"
        x2="20"
        y1="33"
        y2="39"
        variants={{
          light: { opacity: 1 },
          dark: { opacity: 0 },
        }}
        transition={shouldReduceMotion ? { duration: 0 } : undefined}
      />
      <motion.line
        x1="29.5"
        x2="33"
        y1="29.5"
        y2="33"
        variants={{
          light: { opacity: 1 },
          dark: { opacity: 0 },
        }}
        transition={shouldReduceMotion ? { duration: 0 } : undefined}
      />
      <motion.line
        x1="33"
        x2="39"
        y1="20"
        y2="20"
        variants={{
          light: { opacity: 1 },
          dark: { opacity: 0 },
        }}
        transition={shouldReduceMotion ? { duration: 0 } : undefined}
      />
      <motion.line
        x1="29.5"
        x2="33"
        y1="10.5"
        y2="7"
        variants={{
          light: { opacity: 1 },
          dark: { opacity: 0 },
        }}
        transition={shouldReduceMotion ? { duration: 0 } : undefined}
      />
    </motion.svg>
  );
};
