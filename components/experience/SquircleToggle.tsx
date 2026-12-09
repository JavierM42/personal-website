import classNames from "classnames";
import { motion, useReducedMotion } from "framer-motion";
import { ButtonHTMLAttributes, FC, ReactNode, Ref } from "react";

export type SquircleToggleProps = {
  /** Below the squircle when large, in a tooltip when small */
  label: string;
  /** Centered inside the squircle, sized to fit */
  icon?: ReactNode;
  isOn: boolean;
  /** Leave out for a toggle that does nothing yet */
  onToggle?: () => void;
  size: "large" | "small";
  /** Animates the squircle between its large and small spots */
  layoutId?: string;
  /** Invisible, keeping its space */
  isPlaceholder?: boolean;
  ref?: Ref<HTMLButtonElement>;
  /** Set by WithTooltip; not a DOM attribute */
  tooltip?: unknown;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onToggle">;

export const SquircleToggle: FC<SquircleToggleProps> = ({
  label,
  icon,
  isOn,
  onToggle,
  size,
  layoutId,
  isPlaceholder = false,
  ref,
  tooltip: _tooltip,
  ...buttonProps
}) => {
  const isDisabled = !onToggle;
  const isSmall = size === "small";
  const transition = useReducedMotion()
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 400, damping: 35 };

  return (
    <button
      {...buttonProps}
      ref={ref}
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-disabled={isDisabled || undefined}
      // The visible label names the large toggle; the small one only has a tooltip
      aria-label={isSmall ? label : undefined}
      aria-hidden={isPlaceholder || undefined}
      tabIndex={isPlaceholder ? -1 : undefined}
      onClick={onToggle}
      className={classNames(
        "group flex flex-col items-center gap-3 focus-visible:outline-hidden",
        isDisabled && "cursor-default",
        isPlaceholder && "invisible"
      )}
    >
      <motion.span
        layoutId={layoutId}
        transition={transition}
        className={classNames(
          "squircle flex items-center justify-center",
          isSmall ? "w-9 h-9" : "w-20 h-20 sm:w-24 sm:h-24",
          "bg-white border border-neutral-200 text-neutral-900 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
          "transition-[background-color,border-color] duration-200",
          "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-neutral-900 dark:group-focus-visible:outline-neutral-100",
          !isDisabled &&
            "group-hover:bg-neutral-100 group-hover:border-neutral-300 dark:group-hover:bg-neutral-800 dark:group-hover:border-neutral-700"
        )}
      >
        <motion.span
          layoutId={layoutId && `${layoutId}-icon`}
          transition={transition}
          className={classNames(
            "flex items-center justify-center *:w-full *:h-full",
            isSmall ? "w-5 h-5" : "w-10 h-10 sm:w-12 sm:h-12"
          )}
        >
          {icon}
        </motion.span>
      </motion.span>
      {!isSmall && (
        <span className="text-sm text-neutral-600 dark:text-neutral-400">
          {label}
        </span>
      )}
    </button>
  );
};
