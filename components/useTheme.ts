import { useCallback, useEffect, useSyncExternalStore } from "react";
import { RevealOrigin, revealSwitch } from "./revealSwitch";

/** The site's looks, in the order the theme picker lists them */
// Space, the showiest, in the middle where it's easiest to reach
export const themes = ["minimal", "space", "blueprint"] as const;
export type Theme = (typeof themes)[number];

export const themeNames: Record<Theme, string> = {
  minimal: "Minimal",
  blueprint: "Blueprint",
  space: "Space",
};

/** The class a theme puts on <body>; the default has none (see app/globals.css) */
export const themeClassName = (theme: Theme) =>
  theme === "minimal" ? undefined : `theme-${theme}`;

// Shared by every theme control on the page, so they stay in sync
let currentTheme: Theme = "minimal";
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => currentTheme;

const applyTheme = (theme: Theme) => {
  for (const other of themes) {
    const className = themeClassName(other);
    if (className) document.body.classList.toggle(className, other === theme);
  }
};

type SwitchOptions = {
  /** Where the next theme grows from */
  origin?: RevealOrigin;
  /** Runs in the same update as the switch, e.g. to remove a preview */
  onSwitch?: () => void;
};

export const useTheme = () => {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => applyTheme(theme), [theme]);

  const setTheme = useCallback(
    (theme: Theme, { origin, onSwitch }: SwitchOptions = {}) =>
      revealSwitch(() => {
        currentTheme = theme;
        applyTheme(currentTheme);
        listeners.forEach((listener) => listener());
        onSwitch?.();
      }, origin),
    [],
  );

  return { theme, setTheme };
};
