import { usePathname, useRouter } from "next/navigation";
import {
  animate,
  useMotionValue,
  useReducedMotion,
  ValueAnimationTransition,
} from "framer-motion";
import { FC, PointerEvent, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ClaudeCodeLogo } from "../ClaudeCodeLogo";
import { ColorSchemeIcon } from "../ColorSchemeIcon";
import { useNavSlot } from "../nav/NavSlot";
import { useColorScheme } from "../useColorScheme";
import WithTooltip from "../WithTooltip";
import { ColorSchemeLens } from "./ColorSchemeLens";
import { SquircleToggle, SquircleToggleProps } from "./SquircleToggle";

type Props = {
  /** Show the toggles in the nav bar only. For pages without the hero. */
  alwaysInNav?: boolean;
  /** Otherwise they show in place, and move to the nav bar while this is true */
  isInNav?: boolean;
};

/** Pages whose pre-AI version isn't at the same path: the list pages were
 * sections of the old home page */
const beforeAiPaths: Record<string, string> = {
  "/": "/no-ai",
  "/blog": "/no-ai#blog",
  "/open-source": "/no-ai",
};

/**
 * How big the color scheme preview gets, from the window size: quickly to
 * the first size, then slowly on to the second
 */
const lensRadii = () => {
  const shortSide = Math.min(window.innerWidth, window.innerHeight);
  return [shortSide * 0.22, shortSide * 0.45];
};
/** Hovering for this long opens the preview, so passing over doesn't */
const LENS_DELAY_MS = 200;
/** The toggle flips to the other scheme first; then the blob grows out from behind it */
const LENS_GROW_DELAY_MS = 250;
/** Eases in, so the blob starts slow, then settles */
const LENS_GROW: ValueAnimationTransition<number> = {
  duration: 9,
  // 1.2s eased in and out to the first size, then a slow drift to the second
  times: [0, 0.13, 1],
  ease: [
    // The first ends still moving and the second starts at that speed, so
    // the hand-off doesn't stall: about 40px/s on a 900px-tall window
    [0.4, 0, 0.3, 0.8],
    [0.2, 0.3, 0.5, 1],
  ],
};

/** The squircle inside a toggle: the label below it doesn't count */
const squircleRect = (button: HTMLButtonElement) =>
  (button.firstElementChild ?? button).getBoundingClientRect();
const LENS_SHRINK = { duration: 0.4, ease: [0.4, 0, 0.2, 1] } as const;

export const ExperienceToggles: FC<Props> = ({
  alwaysInNav = false,
  isInNav: isMovedToNav = false,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isBeforeAi, setIsBeforeAi] = useState(false);
  const { colorScheme, toggleColorScheme } = useColorScheme();

  const otherColorScheme = colorScheme === "dark" ? "light" : "dark";

  // The color scheme preview: a blob growing out of the toggle while hovered
  const shouldReduceMotion = useReducedMotion();
  const lensRadius = useMotionValue(0);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const lensCenter = useRef({ x: 0, y: 0 });
  const movePointer = (event: PointerEvent<HTMLButtonElement>) => {
    pointerX.set(event.clientX);
    pointerY.set(event.clientY);
  };
  const [lens, setLens] = useState<{
    x: number;
    y: number;
    closedRadius: number;
    isOpen: boolean;
  } | null>(null);
  const lensTimer = useRef<number>(undefined);
  const lensGrowTimer = useRef<number>(undefined);
  const closedRadius = useRef(0);
  const isLensMounted = useRef(false);
  isLensMounted.current = lens !== null;
  // After a switch, the pointer "re-enters" the toggle when the transition
  // ends. No new preview until it really leaves.
  const isLensSuppressed = useRef<"no" | "switching" | "until-leave">("no");

  const openLens = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse" || isLensSuppressed.current !== "no")
      return;
    const rect = squircleRect(event.currentTarget);
    window.clearTimeout(lensTimer.current);
    lensTimer.current = window.setTimeout(() => {
      // Smaller than the toggle, so the wobble stays hidden behind it
      closedRadius.current = (rect.width / 2) * 0.8;
      // Reopening while it shrinks: grow from where it is
      if (!isLensMounted.current) lensRadius.jump(closedRadius.current);
      setLens({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        closedRadius: closedRadius.current,
        isOpen: true,
      });
      if (shouldReduceMotion) {
        lensRadius.jump(lensRadii()[0]);
        return;
      }
      window.clearTimeout(lensGrowTimer.current);
      lensGrowTimer.current = window.setTimeout(
        () =>
          animate(lensRadius, [lensRadius.get(), ...lensRadii()], LENS_GROW),
        // Already open and shrinking: no need to wait for the flip
        isLensMounted.current ? 0 : LENS_GROW_DELAY_MS,
      );
    }, LENS_DELAY_MS);
  };

  const closeLens = () => {
    window.clearTimeout(lensTimer.current);
    window.clearTimeout(lensGrowTimer.current);
    if (isLensSuppressed.current === "until-leave") {
      isLensSuppressed.current = "no";
    }
    if (shouldReduceMotion) {
      setLens(null);
      return;
    }
    animate(lensRadius, closedRadius.current, LENS_SHRINK);
    setLens((lens) => lens && { ...lens, isOpen: false });
  };

  const navSlot = useNavSlot();
  const isInNav = alwaysInNav || isMovedToNav;

  const toggles: (Pick<
    SquircleToggleProps,
    | "label"
    | "hoverLabel"
    | "icon"
    | "isOn"
    | "onToggle"
    | "onPointerEnter"
    | "onPointerLeave"
    | "onPointerMove"
    | "previewColorScheme"
  > & { id: string })[] = [
    {
      id: "experience",
      label: isBeforeAi ? "Before AI" : "Built with AI",
      icon: (
        <ClaudeCodeLogo
          banned={isBeforeAi}
          gapClassName="stroke-white dark:stroke-neutral-900"
        />
      ),
      isOn: isBeforeAi,
      onToggle: () => {
        // Show the switch flip, then go to this page on the pre-AI site
        setIsBeforeAi(true);
        router.push(beforeAiPaths[pathname ?? "/"] ?? `/no-ai${pathname}`);
      },
    },
    {
      id: "color-scheme",
      label: colorScheme === "dark" ? "Dark" : "Light",
      icon: (
        // While previewing, it already shows what a click turns it into
        <ColorSchemeIcon
          colorScheme={lens ? otherColorScheme : colorScheme}
          className="stroke-current"
        />
      ),
      previewColorScheme: lens ? otherColorScheme : undefined,
      hoverLabel: `Switch to ${otherColorScheme}`,
      isOn: colorScheme === "dark",
      onPointerEnter: (event) => {
        movePointer(event);
        openLens(event);
      },
      onPointerMove: movePointer,
      onPointerLeave: closeLens,
      onToggle: (event) => {
        window.clearTimeout(lensTimer.current);
        window.clearTimeout(lensGrowTimer.current);
        const rect = squircleRect(event.currentTarget);
        // The new scheme grows out of the preview, or out of the toggle
        const origin = lens
          ? { ...lensCenter.current, radius: lensRadius.get() }
          : {
              x: rect.left + rect.width / 2,
              y: rect.top + rect.height / 2,
              radius: rect.width / 2,
            };
        isLensSuppressed.current = "switching";
        toggleColorScheme({ origin, onSwitch: () => setLens(null) }).then(
          () => (isLensSuppressed.current = "until-leave"),
        );
      },
    },
    { id: "theme", label: "Theme", isOn: false },
  ];

  return (
    <>
      {!alwaysInNav && (
        <div className="flex flex-wrap justify-center gap-6 mt-14 sm:gap-10">
          {toggles.map(({ id, ...toggle }) => (
            <SquircleToggle
              key={id}
              {...toggle}
              size="large"
              // While in the nav bar, keep the space so the page doesn't jump
              layoutId={isInNav ? undefined : id}
              isPlaceholder={isInNav}
            />
          ))}
        </div>
      )}
      {isInNav &&
        navSlot &&
        createPortal(
          <div className="flex items-center gap-2">
            {toggles.map(({ id, ...toggle }) => (
              <WithTooltip
                key={id}
                text={
                  toggle.hoverLabel ? `${toggle.hoverLabel} mode` : toggle.label
                }
                placement="bottom"
              >
                <SquircleToggle {...toggle} size="small" layoutId={id} />
              </WithTooltip>
            ))}
          </div>,
          navSlot,
        )}
      {lens && (
        <ColorSchemeLens
          x={lens.x}
          y={lens.y}
          pointerX={pointerX}
          pointerY={pointerY}
          centerRef={lensCenter}
          radius={lensRadius}
          colorScheme={otherColorScheme}
          isOpen={lens.isOpen}
          closedRadius={lens.closedRadius}
          onClosed={() => setLens(null)}
        />
      )}
    </>
  );
};
