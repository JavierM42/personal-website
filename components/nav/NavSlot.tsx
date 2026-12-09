import { createContext, useContext } from "react";

/** Height of the fixed nav bar in pixels (h-14) */
export const NAV_HEIGHT = 56;

/**
 * The element at the right end of the nav bar. Components render into it
 * with a portal, e.g. the experience toggles once they're scrolled past.
 */
export const NavSlotContext = createContext<HTMLElement | null>(null);

export const useNavSlot = () => useContext(NavSlotContext);
