import classNames from "classnames";
import { motion } from "framer-motion";
import { useDockTransition } from "./useDockTransition";
import { ButtonHTMLAttributes, FC, MouseEvent, ReactNode, Ref } from "react";
import { ColorScheme } from "../useColorScheme";

export type SquircleToggleProps = {
  /** Below the squircle when large, in a tooltip when small */
  label: string;
  /** What a click does, in place of the label while hovered */
  hoverLabel?: string;
  /** Centered inside the squircle, sized to fit */
  icon?: ReactNode;
  isOn: boolean;
  /** While a preview grows behind it (usePreviewLens): it sits above it */
  isPreviewing?: boolean;
  /** While previewing a color scheme: the squircle already takes it */
  previewColorScheme?: ColorScheme;
  /** Leave out for a toggle that does nothing yet */
  onToggle?: (event: MouseEvent<HTMLButtonElement>) => void;
  size: "large" | "small";
  /** Animates the squircle between its large and small spots */
  layoutId?: string;
  /** Where it sets off in the line moving between them, see useDockTransition */
  dockOrder?: number;
  /** Invisible, keeping its space */
  isPlaceholder?: boolean;
  ref?: Ref<HTMLButtonElement>;
  /** Set by WithTooltip; not a DOM attribute */
  tooltip?: unknown;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onToggle">;

export const SquircleToggle: FC<SquircleToggleProps> = ({
  label,
  hoverLabel,
  isPreviewing = false,
  previewColorScheme,
  icon,
  isOn,
  onToggle,
  size,
  layoutId,
  dockOrder,
  isPlaceholder = false,
  ref,
  tooltip: _tooltip,
  ...buttonProps
}) => {
  const isDisabled = !onToggle;
  const isSmall = size === "small";
  const transition = useDockTransition(dockOrder);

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
      // The preview's copy of the page hides this toggle: the real one is on top
      data-previewing={isPreviewing || undefined}
      // Its hover states don't make a preview made ahead stale (PreviewLens)
      data-lens-source
      tabIndex={isPlaceholder ? -1 : undefined}
      onClick={onToggle}
      className={classNames(
        "group flex flex-col items-center gap-3 focus-visible:outline-hidden",
        isDisabled && "cursor-default",
        isPlaceholder && "invisible",
        // Above the preview, see ColorSchemeLens
        isPreviewing && "relative z-[21]",
      )}
    >
      <motion.span
        layoutId={layoutId}
        transition={transition}
        className={classNames(
          "squircle flex items-center justify-center",
          previewColorScheme,
          isSmall ? "w-9 h-9" : "w-20 h-20 sm:w-24 sm:h-24",
          "bg-white border border-neutral-200 text-neutral-900 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
          "transition-[background-color,border-color] duration-200",
          "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-neutral-900 dark:group-focus-visible:outline-neutral-100",
          !isDisabled &&
            "group-hover:bg-neutral-100 group-hover:border-neutral-300 dark:group-hover:bg-neutral-800 dark:group-hover:border-neutral-700",
        )}
      >
        <motion.span
          layoutId={layoutId && `${layoutId}-icon`}
          transition={transition}
          className={classNames(
            "flex items-center justify-center *:w-full *:h-full",
            isSmall ? "w-5 h-5" : "w-10 h-10 sm:w-12 sm:h-12",
          )}
        >
          {icon}
        </motion.span>
      </motion.span>
      {!isSmall && (
        // Both labels share one cell, so swapping them doesn't move anything
        // Mid gray while previewing: readable on either scheme as the blob passes under
        <span
          className={classNames(
            "grid text-sm *:[grid-area:1/1]",
            isPreviewing
              ? "text-neutral-500"
              : "text-neutral-600 dark:text-neutral-400",
          )}
        >
          <span
            className={classNames(
              "transition-opacity",
              hoverLabel && "group-hover:opacity-0",
            )}
          >
            {label}
          </span>
          {hoverLabel && (
            <span
              aria-hidden
              className={classNames(
                "opacity-0 transition-opacity group-hover:opacity-100",
                !isPreviewing && "text-neutral-900 dark:text-neutral-100",
              )}
            >
              {hoverLabel}
            </span>
          )}
        </span>
      )}
    </button>
  );
};
