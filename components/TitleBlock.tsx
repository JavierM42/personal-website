import { FC } from "react";

const cellClassName =
  "px-2 py-1 border-neutral-400 dark:border-neutral-600 [&_dt]:text-[0.625rem] [&_dt]:tracking-widest [&_dt]:text-neutral-500";

/**
 * The title block in the corner of a drawing sheet. Only the blueprint
 * theme shows it, on wide screens (see .title-block in app/globals.css).
 */
export const TitleBlock: FC = () => (
  <dl
    aria-hidden
    className="title-block fixed z-30 bottom-4 right-4 w-48 m-0 grid-cols-2 font-mono text-xs uppercase border border-neutral-400 bg-neutral-50/80 text-neutral-800 backdrop-blur-sm dark:border-neutral-600 dark:bg-neutral-950/80 dark:text-neutral-200 [&_dd]:m-0"
  >
    <div className={`${cellClassName} col-span-2 border-b`}>
      <dt>Project</dt>
      <dd>javiermorales.dev</dd>
    </div>
    <div className={`${cellClassName} border-b border-r`}>
      <dt>Drawn by</dt>
      <dd>J. Morales</dd>
    </div>
    <div className={`${cellClassName} border-b`}>
      <dt>Checked by</dt>
      <dd>Claude</dd>
    </div>
    <div className={`${cellClassName} border-r`}>
      <dt>Scale</dt>
      <dd>1:1</dd>
    </div>
    <div className={cellClassName}>
      <dt>Sheet</dt>
      <dd>1 of 1</dd>
    </div>
  </dl>
);
