import { usePathname } from "next/navigation";
import { FC, useState } from "react";
import { createPortal } from "react-dom";
import { ClaudeCodeLogo } from "../ClaudeCodeLogo";
import { ColorSchemeIcon } from "../ColorSchemeIcon";
import { useNavSlot } from "../nav/NavSlot";
import { useColorScheme } from "../useColorScheme";
import { useTheme } from "../useTheme";
import WithTooltip from "../WithTooltip";
import { navigateWithReveal } from "./crossSiteReveal";
import { SquircleToggle, SquircleToggleProps } from "./SquircleToggle";
import { ThemePicker } from "./ThemePicker";
import { usePreviewLens } from "./usePreviewLens";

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

/** The squircle inside a toggle: the label below it doesn't count */
const squircleRect = (button: HTMLElement) =>
  (button.firstElementChild ?? button).getBoundingClientRect();

export const ExperienceToggles: FC<Props> = ({
  alwaysInNav = false,
  isInNav: isMovedToNav = false,
}) => {
  const pathname = usePathname() ?? "/";
  const [isBeforeAi, setIsBeforeAi] = useState(false);
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const otherColorScheme = colorScheme === "dark" ? "light" : "dark";
  const { theme } = useTheme();
  const beforeAiUrl = beforeAiPaths[pathname] ?? `/no-ai${pathname}`;

  // While hovered, each toggle grows a blob previewing what a click does
  const colorSchemePreview = usePreviewLens({
    content: { kind: "copy", colorScheme: otherColorScheme, theme },
    measure: squircleRect,
  });
  const beforeAiPreview = usePreviewLens({
    content: { kind: "page", url: beforeAiUrl },
    measure: squircleRect,
  });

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
    | "isPreviewing"
    | "previewColorScheme"
  > & { id: string; tooltip: string })[] = [
    {
      id: "experience",
      label: isBeforeAi ? "Before AI" : "Built with AI",
      hoverLabel: "Go before AI",
      tooltip: "Go to the site from before AI",
      icon: (
        // While previewing, it already shows what a click turns it into
        <ClaudeCodeLogo
          banned={isBeforeAi || beforeAiPreview.isPreviewing}
          gapClassName="stroke-white dark:stroke-neutral-900"
        />
      ),
      isOn: isBeforeAi,
      isPreviewing: beforeAiPreview.isPreviewing,
      ...beforeAiPreview.handlers,
      onToggle: (event) => {
        // Show the switch flip, then go to this page on the pre-AI site,
        // which grows in from the preview
        setIsBeforeAi(true);
        const button = event.currentTarget;
        const origin = beforeAiPreview.startSwitch(button);
        navigateWithReveal(
          beforeAiUrl,
          () =>
            beforeAiPreview.isPreviewing
              ? beforeAiPreview.startSwitch(button)
              : origin,
          () => {
            // Back here from the browser's cache: as before the click
            setIsBeforeAi(false);
            beforeAiPreview.remove();
            beforeAiPreview.endSwitch();
          },
        );
      },
    },
    {
      id: "color-scheme",
      label: colorScheme === "dark" ? "Dark" : "Light",
      hoverLabel: `Switch to ${otherColorScheme}`,
      tooltip: `Switch to ${otherColorScheme} mode`,
      icon: (
        // While previewing, it already shows what a click turns it into
        <ColorSchemeIcon
          colorScheme={
            colorSchemePreview.isPreviewing ? otherColorScheme : colorScheme
          }
          className="stroke-current"
        />
      ),
      isOn: colorScheme === "dark",
      isPreviewing: colorSchemePreview.isPreviewing,
      previewColorScheme: colorSchemePreview.isPreviewing
        ? otherColorScheme
        : undefined,
      ...colorSchemePreview.handlers,
      onToggle: (event) => {
        // The new scheme grows out of the preview, or out of the toggle
        const origin = colorSchemePreview.startSwitch(event.currentTarget);
        toggleColorScheme({
          origin,
          onSwitch: colorSchemePreview.remove,
        }).then(colorSchemePreview.endSwitch);
      },
    },
  ];

  return (
    <>
      {!alwaysInNav && (
        <div className="flex flex-wrap justify-center gap-3 min-[375px]:gap-6 mt-6 sm:gap-10">
          {toggles.map(({ id, tooltip: _tooltip, ...toggle }, index) => (
            <SquircleToggle
              key={id}
              {...toggle}
              // Back down into the hero, the other way round from going up
              dockOrder={index}
              size="large"
              // While in the nav bar, keep the space so the page doesn't jump
              layoutId={isInNav ? undefined : id}
              isPlaceholder={isInNav}
            />
          ))}
          <ThemePicker
            dockOrder={toggles.length}
            size="large"
            layoutId={isInNav ? undefined : "theme"}
            isPlaceholder={isInNav}
          />
        </div>
      )}
      {isInNav &&
        navSlot &&
        createPortal(
          <div className="flex items-center gap-2">
            {toggles.map(({ id, tooltip, ...toggle }, index) => (
              <WithTooltip key={id} text={tooltip} placement="bottom">
                <SquircleToggle
                  {...toggle}
                  size="small"
                  layoutId={id}
                  dockOrder={toggles.length - index}
                />
              </WithTooltip>
            ))}
            <ThemePicker size="small" layoutId="theme" dockOrder={0} />
          </div>,
          navSlot,
        )}
      {colorSchemePreview.lens}
      {beforeAiPreview.lens}
    </>
  );
};
