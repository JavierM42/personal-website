import Link from "next/link";
import { FC, ReactNode } from "react";

type Props = {
  children?: ReactNode;
  /** Before the brand, e.g. the phone's menu button (NavMenu) */
  menu?: ReactNode;
  /** Receives the element at the right end, see NavSlotContext */
  slotRef?: (element: HTMLElement | null) => void;
};

/** The bar along the top; the themes restyle it, see .site-nav in app/globals.css */
export const NavBar: FC<Props> = ({ children, menu, slotRef }) => {
  return (
    <header className="site-nav fixed inset-x-0 top-0 z-40 flex items-center w-full gap-4 px-4 h-14 border-b border-neutral-200/70 bg-neutral-50/70 dark:border-neutral-800/70 dark:bg-neutral-950/70 backdrop-blur-sm">
      <div className="site-nav-links relative flex items-center flex-1 h-full gap-6 overflow-x-clip text-sm text-neutral-600 dark:text-neutral-400 [&_a]:hover:no-underline [&_a:hover]:text-neutral-900 dark:[&_a:hover]:text-neutral-100">
        {menu}
        <Link href="/">
          <span className="site-nav-brand font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            javiermorales.dev
          </span>
        </Link>
        {children}
      </div>
      <div ref={slotRef} className="flex items-center" />
    </header>
  );
};
