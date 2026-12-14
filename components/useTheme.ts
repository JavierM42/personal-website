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

/** The tab's icon, a drawing of the theme in public/icons */
const applyFavicon = (theme: Theme) => {
  const icon = document.querySelector<HTMLLinkElement>(
    'link[rel="icon"][type="image/svg+xml"]',
  );
  const href = `/icons/${theme}.svg`;
  if (icon && icon.getAttribute("href") !== href) icon.href = href;
};

/** Next puts the default icon back on each page it goes to: switch it again */
const keepFavicon = () => {
  const observer = new MutationObserver(() => applyFavicon(currentTheme));
  observer.observe(document.head, { childList: true });
  return () => observer.disconnect();
};

const applyTheme = (theme: Theme) => {
  applyFavicon(theme);
  for (const other of themes) {
    const className = themeClassName(other);
    if (className) document.body.classList.toggle(className, other === theme);
  }
};

/**
 * The other themes' heading fonts, fetched when the browser has a moment, so
 * a first switch (or preview) doesn't stall, or swap fonts, as they arrive
 */
let areFontsWarm = false;
const warmThemeFonts = () => {
  if (areFontsWarm) return;
  areFontsWarm = true;
  const load = () => {
    const style = getComputedStyle(document.documentElement);
    for (const variable of ["--font-space", "--font-architect"]) {
      const family = style.getPropertyValue(variable).trim();
      if (family) document.fonts.load(`1em ${family}`).catch(() => {});
    }
  };
  // Safari has no requestIdleCallback
  if (typeof window.requestIdleCallback === "function")
    requestIdleCallback(load, { timeout: 4000 });
  else window.setTimeout(load, 1500);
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
  useEffect(keepFavicon, []);
  useEffect(warmThemeFonts, []);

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
