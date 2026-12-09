import { usePathname, useRouter } from "next/navigation";
import { FC, useState } from "react";
import { createPortal } from "react-dom";
import { ClaudeCodeLogo } from "../ClaudeCodeLogo";
import { ColorSchemeIcon } from "../ColorSchemeIcon";
import { useNavSlot } from "../nav/NavSlot";
import { useColorScheme } from "../useColorScheme";
import WithTooltip from "../WithTooltip";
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

export const ExperienceToggles: FC<Props> = ({
  alwaysInNav = false,
  isInNav: isMovedToNav = false,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isBeforeAi, setIsBeforeAi] = useState(false);
  const { colorScheme, toggleColorScheme } = useColorScheme();

  const navSlot = useNavSlot();
  const isInNav = alwaysInNav || isMovedToNav;

  const toggles: (Pick<
    SquircleToggleProps,
    "label" | "icon" | "isOn" | "onToggle"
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
              <WithTooltip key={id} text={toggle.label} placement="bottom">
                <SquircleToggle {...toggle} size="small" layoutId={id} />
              </WithTooltip>
            ))}
          </div>,
          navSlot,
        )}
    </>
  );
};
