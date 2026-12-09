import { usePathname, useRouter } from "next/navigation";
import { FC, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ClaudeCodeLogo } from "../ClaudeCodeLogo";
import { ColorSchemeIcon } from "../ColorSchemeIcon";
import { useNavSlot } from "../nav/NavSlot";
import { useColorScheme } from "../useColorScheme";
import { useScrolledPast } from "../useScrolledPast";
import WithTooltip from "../WithTooltip";
import { SquircleToggle, SquircleToggleProps } from "./SquircleToggle";

/** Height of the fixed nav bar (h-14) */
const NAV_HEIGHT = 56;
/** Move to the nav bar this far before the toggles reach it, while still fully visible */
const MOVE_AHEAD = 16;

type Props = {
  /**
   * Show the toggles in the nav bar only. For pages without the hero.
   * Otherwise they show in place, and move to the nav bar once scrolled past.
   */
  alwaysInNav?: boolean;
};

export const ExperienceToggles: FC<Props> = ({ alwaysInNav = false }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isBeforeAi, setIsBeforeAi] = useState(false);
  const { colorScheme, toggleColorScheme } = useColorScheme();

  const navSlot = useNavSlot();
  const rowRef = useRef<HTMLDivElement>(null);
  const isScrolledPast = useScrolledPast(rowRef, NAV_HEIGHT + MOVE_AHEAD);
  const isInNav = alwaysInNav || isScrolledPast;

  const toggles: (Pick<
    SquircleToggleProps,
    "label" | "icon" | "isOn" | "onToggle"
  > & { id: string })[] = [
    {
      id: "experience",
      label: isBeforeAi ? "Before AI" : "With AI",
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
        router.push(pathname === "/" ? "/no-ai" : `/no-ai${pathname}`);
      },
    },
    {
      id: "color-scheme",
      label: colorScheme === "dark" ? "Dark" : "Light",
      icon: (
        <ColorSchemeIcon colorScheme={colorScheme} className="stroke-current" />
      ),
      isOn: colorScheme === "dark",
      onToggle: toggleColorScheme,
    },
    { id: "theme", label: "Theme", isOn: false },
  ];

  return (
    <>
      {!alwaysInNav && (
        <div
          ref={rowRef}
          className="flex flex-wrap justify-center gap-6 mt-14 sm:gap-10"
        >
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
              <WithTooltip key={id} text={toggle.label} placement="bottom">
                <SquircleToggle {...toggle} size="small" layoutId={id} />
              </WithTooltip>
            ))}
          </div>,
          navSlot
        )}
    </>
  );
};
