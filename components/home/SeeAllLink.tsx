import Link from "next/link";
import { FC } from "react";

/** Below a short list on the home page, leads to the page with all of it */
export const SeeAllLink: FC<{ href: string; children: string }> = ({
  href,
  children,
}) => (
  <Link
    href={href}
    className="see-all group inline-flex items-center gap-1 mt-6 text-sm no-underline text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
  >
    {children}
    <span
      aria-hidden
      className="transition-transform group-hover:translate-x-0.5"
    >
      →
    </span>
  </Link>
);
