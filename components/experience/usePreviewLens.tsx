import {
  animate,
  useMotionValue,
  useReducedMotion,
  ValueAnimationTransition,
} from "framer-motion";
import { PointerEvent, ReactNode, useRef, useState } from "react";
import {
  discardPreparedLens,
  LensContent,
  PreviewLens,
  prepareLens,
  useWarmLens,
} from "./PreviewLens";

/**
 * How big the preview gets, from the window size: quickly to the first
 * size, then slowly on to the second
 */
const lensRadii = () => {
  const shortSide = Math.min(window.innerWidth, window.innerHeight);
  return [shortSide * 0.22, shortSide * 0.45];
};
/** Hovering for this long opens the preview, so passing over doesn't */
const LENS_DELAY_MS = 120;
/** The toggle shows its preview state first; then the blob grows out from behind it */
const LENS_GROW_DELAY_MS = 80;
const LENS_GROW: ValueAnimationTransition<number> = {
  duration: 9,
  // 0.6s, quick out of the gate, to the first size, then a slow drift to
  // the second
  times: [0, 0.067, 1],
  ease: [
    // The first ends still moving and the second starts at that speed, so
    // the hand-off doesn't stall: about 40px/s on a 900px-tall window
    [0.3, 0, 0.3, 0.9],
    [0.2, 0.32, 0.5, 1],
  ],
};
const LENS_SHRINK = { duration: 0.4, ease: [0.4, 0, 0.2, 1] } as const;

export type LensOrigin = { x: number; y: number; radius: number };

type Options = {
  /** What the blob shows, read when it opens */
  content: LensContent;
  /** The part of the button the blob grows from behind. Defaults to all of it. */
  measure?: (button: HTMLElement) => DOMRect;
};

/**
 * A preview that grows as a blob from behind a button while it's hovered,
 * showing what a click leads to. Spread `handlers` on the button, raise the
 * button above the blob (z-[21]) and mark it data-previewing while
 * `isPreviewing`, and render `lens`.
 */
export const usePreviewLens = ({
  content,
  measure = (button) => button.getBoundingClientRect(),
}: Options) => {
  useWarmLens(content);
  const shouldReduceMotion = useReducedMotion();
  const radius = useMotionValue(0);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const center = useRef({ x: 0, y: 0 });
  const [lens, setLens] = useState<{
    x: number;
    y: number;
    closedRadius: number;
    isOpen: boolean;
  } | null>(null);
  const openTimer = useRef<number>(undefined);
  const growTimer = useRef<number>(undefined);
  const closedRadius = useRef(0);
  const isMounted = useRef(false);
  isMounted.current = lens !== null;
  // Grows once it's both time to and the content is ready (a page loads)
  const isGrowDue = useRef(false);
  const isReady = useRef(false);
  // After a switch, the pointer "re-enters" the button when the transition
  // ends. No new preview until it really leaves.
  const suppressed = useRef<"no" | "switching" | "until-leave">("no");

  const grow = () => {
    if (!isGrowDue.current || !isReady.current) return;
    if (shouldReduceMotion) radius.jump(lensRadii()[0]);
    else animate(radius, [radius.get(), ...lensRadii()], LENS_GROW);
  };

  const movePointer = (event: PointerEvent<HTMLElement>) => {
    pointerX.set(event.clientX);
    pointerY.set(event.clientY);
  };

  const open = (event: PointerEvent<HTMLElement>) => {
    movePointer(event);
    if (event.pointerType !== "mouse" || suppressed.current !== "no") return;
    const rect = measure(event.currentTarget);
    // Usually made long before (useWarmLens); if not, in the background
    // while the hover lingers, ready when it opens
    if (!isMounted.current) prepareLens(content, LENS_DELAY_MS * 0.75);
    window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => {
      // Smaller than the button, so the wobble stays hidden behind it
      closedRadius.current = (rect.width / 2) * 0.8;
      const isReopening = isMounted.current;
      if (!isReopening) {
        radius.jump(closedRadius.current);
        isReady.current = false;
      }
      isGrowDue.current = false;
      setLens({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        closedRadius: closedRadius.current,
        isOpen: true,
      });
      window.clearTimeout(growTimer.current);
      growTimer.current = window.setTimeout(
        () => {
          isGrowDue.current = true;
          grow();
        },
        // Already open and shrinking, or no motion: no need to wait
        isReopening || shouldReduceMotion ? 0 : LENS_GROW_DELAY_MS,
      );
    }, LENS_DELAY_MS);
  };

  const close = () => {
    // Left before it opened: what was made ahead isn't needed
    if (!isMounted.current) discardPreparedLens();
    window.clearTimeout(openTimer.current);
    window.clearTimeout(growTimer.current);
    isGrowDue.current = false;
    if (suppressed.current === "until-leave") suppressed.current = "no";
    if (shouldReduceMotion) {
      setLens(null);
      return;
    }
    animate(radius, closedRadius.current, LENS_SHRINK);
    setLens((lens) => lens && { ...lens, isOpen: false });
  };

  /**
   * Where the result of a click should grow from: the blob, or the button.
   * Also stops the preview from opening or reopening for this click.
   */
  const startSwitch = (button: HTMLElement): LensOrigin => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(growTimer.current);
    suppressed.current = "switching";
    if (lens) return { ...center.current, radius: radius.get() };
    const rect = measure(button);
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      radius: rect.width / 2,
    };
  };

  /** After a switch on this page: allow previews again once the pointer leaves */
  const endSwitch = () => {
    suppressed.current = "until-leave";
  };

  const lensElement: ReactNode = lens && (
    <PreviewLens
      x={lens.x}
      y={lens.y}
      pointerX={pointerX}
      pointerY={pointerY}
      centerRef={center}
      radius={radius}
      content={content}
      onReady={() => {
        isReady.current = true;
        grow();
      }}
      isOpen={lens.isOpen}
      closedRadius={lens.closedRadius}
      onClosed={() => setLens(null)}
    />
  );

  return {
    isPreviewing: lens !== null,
    handlers: {
      onPointerEnter: open,
      onPointerMove: movePointer,
      onPointerLeave: close,
    },
    startSwitch,
    endSwitch,
    /** Removes the blob at once, e.g. in the same update as a switch */
    remove: () => setLens(null),
    lens: lensElement,
  };
};
