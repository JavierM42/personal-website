"use client";

import { FC, useEffect, useRef } from "react";
import GitHubLogo from "../../assets/github.svg";
import LinkedInLogo from "../../assets/linkedin.svg";
import { site } from "../../lib/site";

type Props = {
  links: { href: string; label: string }[];
};

/**
 * The nav's links on a phone, where the bar has no room for them: a menu
 * button at the bar's left that slides a panel in from the side. A modal
 * dialog, so focus stays in it and Escape closes it. The themes restyle it,
 * see .nav-drawer in app/globals.css.
 */
export const NavMenu: FC<Props> = ({ links }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  // Closes if the screen grows past the phone layout, where the bar has the links
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 48rem)");
    const onChange = () => wide.matches && close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label="Menu"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="nav-menu-button flex items-center justify-center w-9 h-9 -ml-2 -mr-3 rounded-lg shrink-0 text-neutral-900 md:hidden dark:text-neutral-100"
      >
        <MenuIcon isOpen={false} />
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        // A tap on the backdrop, outside the panel's content, closes it
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="nav-drawer md:hidden"
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-2 h-14 px-4 shrink-0">
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="flex items-center justify-center w-9 h-9 -ml-2 rounded-lg text-neutral-900 dark:text-neutral-100"
            >
              <MenuIcon isOpen />
            </button>
            <span className="nav-drawer-brand font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              javiermorales.dev
            </span>
          </div>

          <nav
            aria-label="Sections"
            className="flex-1 px-6 pt-6 overflow-y-auto"
          >
            <ul className="m-0 p-0 list-none">
              {links.map(({ href, label }, index) => (
                <li
                  key={href}
                  className="nav-drawer-item"
                  style={{ ["--index" as string]: index }}
                >
                  <a
                    href={href}
                    onClick={close}
                    className="nav-drawer-link group flex items-center justify-between py-3 text-2xl font-semibold tracking-tight no-underline text-neutral-900 dark:text-neutral-100"
                  >
                    {label}
                    <span
                      aria-hidden
                      className="text-lg font-normal text-neutral-400 transition-transform duration-200 group-hover:translate-x-1 dark:text-neutral-500"
                    >
                      →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-drawer-footer px-6 pt-5 pb-8 shrink-0">
            <p className="flex items-center justify-between m-0 mb-3 text-sm text-neutral-500 dark:text-neutral-400">
              Open to new opportunities
              <a
                href={site.resume}
                target="_blank"
                className="font-medium no-underline text-neutral-900 underline-offset-4 hover:underline dark:text-neutral-100"
              >
                Resume (PDF)
              </a>
            </p>
            <div className="flex items-center gap-2">
              <a
                href={`mailto:${site.email}`}
                className="nav-drawer-email flex items-center justify-center flex-1 min-w-0 h-11 px-4 rounded-xl text-sm font-medium truncate no-underline bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
              >
                {site.email}
              </a>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener"
                aria-label="LinkedIn"
                className="squircle flex items-center justify-center w-11 h-11 bg-white border border-neutral-200 text-neutral-900 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100"
              >
                <LinkedInLogo className="w-[18px] h-[18px]" />
              </a>
              <a
                href={site.github}
                target="_blank"
                rel="noopener"
                aria-label="GitHub"
                className="squircle flex items-center justify-center w-11 h-11 bg-white border border-neutral-200 text-neutral-900 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100"
              >
                <GitHubLogo className="w-6 h-6" />
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
};

const MenuIcon: FC<{ isOpen: boolean }> = ({ isOpen }) => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
  >
    <path d={isOpen ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h10M4 17h16"} />
  </svg>
);
