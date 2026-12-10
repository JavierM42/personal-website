"use client";

import { FC, useEffect, useState } from "react";

const cellClassName =
  "px-2 py-1 border-neutral-400 dark:border-neutral-600 [&_dt]:text-[0.625rem] [&_dt]:tracking-widest [&_dt]:text-neutral-500";

/**
 * How far the page is zoomed in, 1 being not at all: the browser's zoom
 * times any pinch zoom. Browser zoom shows in devicePixelRatio, mixed with
 * the screen's own density, a whole number; the outer and inner widths of
 * the window give a rough zoom to tell the two apart.
 */
const getZoom = () => {
  const ratio = window.devicePixelRatio || 1;
  const roughZoom = window.outerWidth / window.innerWidth || 1;
  const density = Math.max(1, Math.round(ratio / roughZoom));
  return (ratio / density) * (window.visualViewport?.scale ?? 1);
};

/** A zoom as a drawing's scale, the nearest ratio of small whole numbers */
const toScale = (zoom: number) => {
  let best = { drawing: 1, real: 1, error: Infinity };
  for (let real = 1; real <= 10; real++) {
    const drawing = Math.max(1, Math.round(zoom * real));
    const error = Math.abs(drawing / real - zoom);
    if (error < best.error - 1e-9) best = { drawing, real, error };
  }
  return `${best.drawing}:${best.real}`;
};

/** The scale the page is drawn at, following the browser's zoom */
const useScale = () => {
  const [scale, setScale] = useState("1:1");

  useEffect(() => {
    const update = () => setScale(toScale(getZoom()));
    update();
    // Zooming resizes the viewport, in CSS pixels
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, []);

  return scale;
};

/**
 * The title block in the corner of a drawing sheet. Only the blueprint
 * theme shows it (see .title-block in app/globals.css): whole on wide
 * screens, and down to its scale on narrower ones, so zooming in, which
 * narrows the page, still shows the scale change.
 */
export const TitleBlock: FC = () => {
  const scale = useScale();

  return (
    <dl
      aria-hidden
      className="title-block fixed z-30 bottom-4 right-4 m-0 grid-cols-2 font-mono text-xs uppercase border border-neutral-400 bg-neutral-50/80 text-neutral-800 backdrop-blur-sm dark:border-neutral-600 dark:bg-neutral-950/80 dark:text-neutral-200 [&_dd]:m-0"
    >
      <div className={`${cellClassName} title-block-full col-span-2 border-b`}>
        <dt>Project</dt>
        <dd>javiermorales.dev</dd>
      </div>
      <div className={`${cellClassName} title-block-full col-span-2 border-b`}>
        <dt>Architect</dt>
        <dd>J. Morales</dd>
      </div>
      <div className={`${cellClassName} title-block-scale`}>
        <dt>Scale</dt>
        <dd>{scale}</dd>
      </div>
      <div className={`${cellClassName} title-block-full`}>
        <dt>Sheet</dt>
        <dd>1 of 1</dd>
      </div>
    </dl>
  );
};
