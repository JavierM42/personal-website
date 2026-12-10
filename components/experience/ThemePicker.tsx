import classNames from "classnames";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ButtonHTMLAttributes,
  CSSProperties,
  FC,
  Fragment,
  KeyboardEvent,
  Ref,
  useEffect,
  useRef,
  useState,
} from "react";
import { ThemeIcon } from "../ThemeIcon";
import { useColorScheme } from "../useColorScheme";
import { Theme, themeNames, themes, useTheme } from "../useTheme";
import WithTooltip from "../WithTooltip";
import { usePreviewLens } from "./usePreviewLens";

type Props = {
  size: "large" | "small";
  /** Animates the squircle between its large and small spots */
  layoutId?: string;
  /** Invisible, keeping its space */
  isPlaceholder?: boolean;
};

/** Leaving for this long closes the picker, so a slip of the cursor doesn't */
const CLOSE_DELAY_MS = 150;
/** The open picker keeps this far from the window's sides */
const EDGE_MARGIN = 8;

type Box = { left: number; top: number; width: number; height: number };

/** Where the picker is, closed and open, relative to its wrapper */
type Layout = {
  closed: Box;
  open: Box;
  /** Each option's side */
  option: number;
  /** Around the options and between them */
  padding: number;
};

/**
 * The theme toggle: a squircle that, hovered or clicked, widens into a larger
 * one holding a squircle per theme. Hovering one of the others grows a blob
 * previewing it (usePreviewLens); clicking it switches, out of the blob.
 */
export const ThemePicker: FC<Props> = ({
  size,
  layoutId,
  isPlaceholder = false,
}) => {
  const isSmall = size === "small";
  const { theme, setTheme } = useTheme();
  const { colorScheme } = useColorScheme();
  const shouldReduceMotion = useReducedMotion();
  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 400, damping: 35 };

  // Here rather than in the options, so a blob can shrink away after the
  // picker closes
  const previews: Record<Theme, ReturnType<typeof usePreviewLens>> = {
    minimal: usePreviewLens({
      content: { kind: "copy", colorScheme, theme: "minimal" },
    }),
    blueprint: usePreviewLens({
      content: { kind: "copy", colorScheme, theme: "blueprint" },
    }),
    space: usePreviewLens({
      content: { kind: "copy", colorScheme, theme: "space" },
    }),
  };
  const isPreviewing = themes.some((option) => previews[option].isPreviewing);

  const [layout, setLayout] = useState<Layout | null>(null);
  const isOpen = layout !== null;
  const [hovered, setHovered] = useState<Theme | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const squircleRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number>(undefined);
  const shouldFocusOnOpen = useRef(false);

  const open = () => {
    window.clearTimeout(closeTimer.current);
    const wrapper = wrapperRef.current;
    const squircle = squircleRef.current;
    if (isOpen || isPlaceholder || !wrapper || !squircle) return;
    const outer = wrapper.getBoundingClientRect();
    const rect = squircle.getBoundingClientRect();
    // Large, it's as tall as the squircle it grows from; small, a little
    // taller, so the options are as big as the nav's other toggles
    const padding = isSmall ? 4 : 8;
    const option = isSmall ? rect.height : rect.height - 2 * padding;
    const width = themes.length * option + (themes.length + 1) * padding;
    const height = option + 2 * padding;
    // Centered on the squircle, unless that would run off the window
    const left = Math.min(
      Math.max(rect.left + rect.width / 2 - width / 2, EDGE_MARGIN),
      window.innerWidth - EDGE_MARGIN - width,
    );
    setLayout({
      closed: {
        left: rect.left - outer.left,
        top: rect.top - outer.top,
        width: rect.width,
        height: rect.height,
      },
      open: {
        left: left - outer.left,
        top: rect.top + rect.height / 2 - height / 2 - outer.top,
        width,
        height,
      },
      option,
      padding,
    });
  };

  const close = () => {
    window.clearTimeout(closeTimer.current);
    setLayout(null);
    setHovered(null);
    // An option that goes away under the cursor never sees it leave
    for (const option of themes) previews[option].handlers.onPointerLeave();
  };

  const closeSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(close, CLOSE_DELAY_MS);
  };

  // Opened from the keyboard: on to the chosen theme
  useEffect(() => {
    if (!isOpen || !shouldFocusOnOpen.current) return;
    shouldFocusOnOpen.current = false;
    panelRef.current
      ?.querySelector<HTMLElement>('[aria-checked="true"]')
      ?.focus();
  }, [isOpen]);

  // A tap outside closes it: touch has no hover to leave
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  });

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const choose = (option: Theme, button: HTMLElement) => {
    if (option === theme) return;
    const preview = previews[option];
    // The theme grows out of its preview, or out of the option
    const origin = preview.startSwitch(button);
    setTheme(option, { origin, onSwitch: preview.remove }).then(
      preview.endSwitch,
    );
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && isOpen) {
      close();
      buttonRef.current?.focus();
      return;
    }
    // Arrows move between the options, as in any radio group
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[
      event.key
    ];
    const options = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>('[role="radio"]') ?? [],
    );
    const index = options.indexOf(document.activeElement as HTMLElement);
    if (!step || index === -1) return;
    event.preventDefault();
    options[(index + step + options.length) % options.length].focus();
  };

  const name = themeNames[theme];

  return (
    <div
      ref={wrapperRef}
      className={classNames(
        "relative flex flex-col items-center",
        isPlaceholder && "invisible",
        // Above the page while open, and above the blob, see usePreviewLens
        (isOpen || isPreviewing) && "z-[21]",
      )}
      aria-hidden={isPlaceholder || undefined}
      // The preview's copy of the page hides the picker: the real one is on top
      data-previewing={isPreviewing || undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") open();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") closeSoon();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) close();
      }}
      onKeyDown={onKeyDown}
    >
      <WithTooltip
        text={isSmall && !isOpen ? `Theme: ${name}` : null}
        placement="bottom"
        elementRef={buttonRef}
      >
        <PlainButton
          ref={buttonRef}
          aria-haspopup="true"
          aria-expanded={isOpen}
          aria-label={`Theme: ${name}`}
          tabIndex={isPlaceholder ? -1 : undefined}
          onClick={(event) => {
            if (isOpen) {
              close();
              return;
            }
            // A click from the keyboard has no pointer position
            shouldFocusOnOpen.current = event.detail === 0;
            open();
          }}
          className="group flex flex-col items-center gap-3 focus-visible:outline-hidden"
        >
          <motion.span
            ref={squircleRef}
            layoutId={layoutId}
            transition={transition}
            className={classNames(
              "squircle flex items-center justify-center",
              isSmall ? "w-9 h-9" : "w-20 h-20 sm:w-24 sm:h-24",
              "bg-white border border-neutral-200 text-neutral-900 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
              "transition-[background-color,border-color] duration-200",
              "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-neutral-900 dark:group-focus-visible:outline-neutral-100",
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
              <ThemeIcon theme={theme} className="stroke-current" />
            </motion.span>
          </motion.span>
          {!isSmall && (
            // The hovered option's name, while there is one
            // Mid gray while previewing: readable on either theme as the blob passes under
            <span
              aria-hidden
              className={classNames(
                "text-sm",
                isPreviewing
                  ? "text-neutral-500"
                  : hovered
                    ? "text-neutral-900 dark:text-neutral-100"
                    : "text-neutral-600 dark:text-neutral-400",
              )}
            >
              {themeNames[hovered ?? theme]}
            </span>
          )}
        </PlainButton>
      </WithTooltip>

      <AnimatePresence>
        {layout && (
          <motion.div
            key="panel"
            ref={panelRef}
            role="radiogroup"
            aria-label="Theme"
            initial={layout.closed}
            animate={layout.open}
            exit={layout.closed}
            transition={transition}
            style={
              { "--squircle-height": `${layout.open.height}px` } as CSSProperties
            }
            className={classNames(
              "squircle-wide absolute overflow-hidden shadow-lg",
              "bg-white border border-neutral-200 dark:bg-neutral-900 dark:border-neutral-800",
            )}
          >
            {/* Centered, so the options show from the middle out as it widens */}
            <motion.div
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={transition}
              className="absolute inset-0 flex items-center justify-center"
              style={{ gap: layout.padding }}
            >
              {themes.map((option) => {
                const isChosen = option === theme;
                const { onPointerEnter, ...handlers } =
                  previews[option].handlers;
                return (
                  <WithTooltip
                    key={option}
                    text={isSmall ? themeNames[option] : null}
                    placement="bottom"
                  >
                    <PlainButton
                      role="radio"
                      aria-checked={isChosen}
                      aria-label={themeNames[option]}
                      tabIndex={isChosen ? 0 : -1}
                      {...handlers}
                      onPointerEnter={(event) => {
                        setHovered(option);
                        // The chosen theme is already the page
                        if (!isChosen) onPointerEnter(event);
                      }}
                      onPointerLeave={() => {
                        setHovered((hovered) =>
                          hovered === option ? null : hovered,
                        );
                        handlers.onPointerLeave();
                      }}
                      onFocus={() => setHovered(option)}
                      onClick={(event) => choose(option, event.currentTarget)}
                      style={{ width: layout.option, height: layout.option }}
                      className={classNames(
                        "squircle shrink-0 flex items-center justify-center",
                        "transition-[background-color,color] duration-200",
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100",
                        isChosen
                          ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-default"
                          : "bg-neutral-100 text-neutral-900 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700",
                      )}
                    >
                      <span className="flex items-center justify-center w-1/2 h-1/2 *:w-full *:h-full">
                        <ThemeIcon theme={option} className="stroke-current" />
                      </span>
                    </PlainButton>
                  </WithTooltip>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {themes.map((option) => (
        <Fragment key={option}>{previews[option].lens}</Fragment>
      ))}
    </div>
  );
};

/** A button that takes WithTooltip's tooltip prop without passing it to the DOM */
const PlainButton: FC<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    ref?: Ref<HTMLButtonElement>;
    tooltip?: unknown;
  }
> = ({ tooltip: _tooltip, ...props }) => <button type="button" {...props} />;
