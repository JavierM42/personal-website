import { FC } from "react";

/**
 * SVG filters that make straight lines wobble like ink traced by hand: noise
 * pushes each pixel a little off course. The blueprint theme draws the pen
 * lines around its boxes with them (see .pen-traced in app/globals.css).
 * Two of them, so a box's two strokes don't wobble the same way.
 */
export const PenFilters: FC = () => (
  <svg
    aria-hidden
    width="0"
    height="0"
    style={{ position: "absolute", width: 0, height: 0 }}
  >
    <filter id="pen-line-1">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.012"
        numOctaves="1"
        seed="3"
      />
      <feDisplacementMap in="SourceGraphic" scale="4" />
    </filter>
    <filter id="pen-line-2">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.02"
        numOctaves="1"
        seed="11"
      />
      <feDisplacementMap in="SourceGraphic" scale="3" />
    </filter>
  </svg>
);
