import { FC, ReactNode } from "react";

type Props = {
  id: string;
  heading: string;
  /** Shown beside the heading, e.g. how many projects */
  count?: number;
  children: ReactNode;
};

/**
 * A section of the home page. Every section gets the same spacing and
 * heading, so the page keeps one rhythm; the page draws the lines between.
 */
export const Section: FC<Props> = ({ id, heading, count, children }) => (
  <section
    id={id}
    aria-labelledby={`${id}-heading`}
    // Glided to when a scroll ends near, see useSectionSnap
    data-snap-section
    className="py-20 sm:py-24 scroll-mt-14"
  >
    <h2
      id={`${id}-heading`}
      className="section-heading flex items-baseline gap-3 m-0 mb-10 text-2xl font-semibold tracking-tight normal-case text-neutral-900 dark:text-neutral-100"
    >
      {heading}
      {count !== undefined && (
        <span className="font-mono text-sm font-normal tracking-normal text-neutral-400 dark:text-neutral-500">
          {count}
        </span>
      )}
    </h2>
    {children}
  </section>
);
