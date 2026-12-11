import classNames from "classnames";
import { motion } from "framer-motion";
import {
  dockTransitionAt,
  useBaseDockTransition,
} from "../../experience/useDockTransition";
import { FC, ReactNode } from "react";
import LinkedInLogo from "../../../assets/linkedin.svg";
import { site } from "../../../lib/site";
import WithTooltip from "../../WithTooltip";

const MailIcon: FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

/** A page with its corner folded and lines of text: the resume */
const ResumeIcon: FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);

const links: {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
  isExternal?: boolean;
}[] = [
  {
    id: "email",
    label: "Email me",
    href: "mailto:hi@javiermorales.dev",
    icon: <MailIcon className="w-5 h-5" />,
  },
  {
    id: "resume",
    label: "Resume",
    href: site.resume,
    icon: <ResumeIcon className="w-5 h-5" />,
    isExternal: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/javierm42/",
    icon: <LinkedInLogo className="w-[18px] h-[18px]" />,
    isExternal: true,
  },
];

type Props = {
  /** A footer row while on the hero, icons in the corner after */
  isDocked: boolean;
};

/**
 * Contact links, fixed to the screen: a quiet footer row on the hero, then
 * icons in the bottom-left corner once scrolled into the content. The row
 * sits on a frosted pill, readable over whatever is behind it: on a short
 * screen, the hero's own content.
 */
export const ContactDock: FC<Props> = ({ isDocked }) => {
  const transition = useBaseDockTransition();

  return (
    <motion.nav
      layout
      transition={transition}
      aria-label="Contact"
      className={classNames(
        "fixed z-30 flex",
        isDocked
          ? // On a phone the corner is the content's: the contact section has them
            "bottom-4 left-4 flex-col gap-2 max-sm:hidden"
          : "contact-footer bottom-5 inset-x-0 w-fit mx-auto items-center gap-1 p-1 rounded-full border border-neutral-200 bg-white/85 backdrop-blur-md shadow-sm dark:border-neutral-800 dark:bg-neutral-900/85",
      )}
    >
      {links.map(({ id, label, href, icon, isExternal }, index) => {
        const linkTransition = dockTransitionAt(
          transition,
          links.length - 1 - index,
        );
        const link = (
          <motion.a
            layoutId={`contact-${id}`}
            transition={linkTransition}
            href={href}
            {...(isExternal && { target: "_blank", rel: "noopener" })}
            aria-label={isDocked ? label : undefined}
            className={classNames(
              "flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100",
              isDocked
                ? "squircle w-10 h-10 border border-neutral-200 bg-white/80 backdrop-blur-sm text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-300 dark:hover:bg-neutral-800"
                : "h-9 px-2.5 min-[375px]:px-3 whitespace-nowrap rounded-full text-sm text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60 dark:text-neutral-300 dark:hover:text-neutral-100 dark:hover:bg-neutral-800/60",
            )}
          >
            <motion.span
              layoutId={`contact-${id}-icon`}
              transition={linkTransition}
              className="flex"
            >
              {icon}
            </motion.span>
            {!isDocked && <span>{label}</span>}
          </motion.a>
        );

        return isDocked ? (
          <WithTooltip key={id} text={label} placement="right">
            {link}
          </WithTooltip>
        ) : (
          <div key={id} className="contents">
            {link}
          </div>
        );
      })}
    </motion.nav>
  );
};
