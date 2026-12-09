import { useCallback, useEffect, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export type ColorScheme = "light" | "dark";

type ToggleOptions = {
  /** Where the new scheme grows from, as a circle, in viewport coordinates */
  origin?: { x: number; y: number; radius: number };
  /** Runs in the same update as the switch, e.g. to remove a preview */
  onSwitch?: () => void;
};

// Shared by every color scheme control on the page, so they stay in sync.
// null follows the browser's prefers-color-scheme.
let userColorScheme: ColorScheme | null = null;
const listeners = new Set<() => void>();
const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  const query = darkQuery();
  query.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", listener);
  };
};

const getSnapshot = (): ColorScheme =>
  userColorScheme ?? (darkQuery().matches ? "dark" : "light");

const getServerSnapshot = (): ColorScheme => "light";

export const useColorScheme = () => {
  const colorScheme = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    // The dark: variant matches a .dark ancestor (see app/globals.css)
    document.body.classList.toggle("dark", colorScheme === "dark");
  }, [colorScheme]);

  const toggleColorScheme = useCallback(
    ({ origin, onSwitch }: ToggleOptions = {}) => {
      const update = () => {
        userColorScheme = getSnapshot() === "dark" ? "light" : "dark";
        document.body.classList.toggle("dark", userColorScheme === "dark");
        flushSync(() => {
          listeners.forEach((listener) => listener());
          onSwitch?.();
        });
      };

      const root = document.documentElement;
      if (
        !origin ||
        !document.startViewTransition ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        update();
        return Promise.resolve();
      }

      // The page as it is, then the new scheme revealed in a growing circle.
      // Color transitions are off so the new page is captured in its end colors.
      root.classList.add("no-transitions");
      const transition = document.startViewTransition(update);
      transition.ready.then(() => {
        const { x, y, radius } = origin;
        const farthestCorner = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y),
        );
        root.animate(
          {
            clipPath: [
              `circle(${radius}px at ${x}px ${y}px)`,
              `circle(${farthestCorner}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 550,
            easing: "cubic-bezier(0.3, 0, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      });
      return transition.finished.finally(() =>
        root.classList.remove("no-transitions"),
      );
    },
    [],
  );

  return { colorScheme, toggleColorScheme };
};
