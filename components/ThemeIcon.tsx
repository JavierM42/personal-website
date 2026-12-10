import { FC } from "react";
import { Theme } from "./useTheme";

type Props = { theme: Theme; className?: string };

/**
 * A plain circle for the minimal theme, a sheet of grid paper for blueprint,
 * a ringed planet for space
 */
export const ThemeIcon: FC<Props> = ({ theme, className }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden
  >
    {theme === "minimal" && <circle cx="20" cy="20" r="11" />}
    {theme === "blueprint" && (
      <>
        <rect x="8" y="8" width="24" height="24" />
        <path d="M16 8v24M24 8v24M8 16h24M8 24h24" strokeWidth="1.25" />
      </>
    )}
    {theme === "space" && (
      <>
        <circle cx="20" cy="21" r="8" />
        <path d="M13.5 16.5C8 14 4.5 14.5 5 17c.6 3.2 8.4 7.4 17.5 9.6 9.1 2.2 13.4 1.6 13-1.4-.3-1.8-2.6-3.6-6.5-5.4" />
        <path d="M31 6v4M29 8h4" strokeWidth="1.75" />
      </>
    )}
  </svg>
);
