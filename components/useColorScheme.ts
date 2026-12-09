import { useCallback, useEffect, useSyncExternalStore } from "react";

export type ColorScheme = "light" | "dark";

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
    getServerSnapshot
  );

  useEffect(() => {
    // The dark: variant matches a .dark ancestor (see app/globals.css)
    document.body.classList.toggle("dark", colorScheme === "dark");
  }, [colorScheme]);

  const toggleColorScheme = useCallback(() => {
    userColorScheme = getSnapshot() === "dark" ? "light" : "dark";
    listeners.forEach((listener) => listener());
  }, []);

  return { colorScheme, toggleColorScheme };
};
