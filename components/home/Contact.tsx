import { FC } from "react";
import GitHubLogo from "../../assets/github.svg";
import LinkedInLogo from "../../assets/linkedin.svg";
import { site } from "../../lib/site";
import { Section } from "./Section";

const focusClassName =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100";

const secondaryClassName = `inline-flex items-center gap-2 h-12 px-5 rounded-full border border-neutral-300 text-neutral-900 no-underline transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-800 ${focusClassName}`;

/** The closing section: how to get in touch */
export const Contact: FC = () => (
  <Section id="contact" heading="Contact">
    <div className="text-panel w-fit max-w-full">
      <p className="max-w-2xl mt-0 mb-8 text-lg leading-relaxed sm:text-xl text-neutral-700 dark:text-neutral-300">
        I'm open to new opportunities. Email is the best way to reach me.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <a
          href="mailto:hi@javiermorales.dev"
          className={`inline-flex items-center h-12 px-6 text-lg rounded-full no-underline bg-neutral-900 text-neutral-50 transition-colors hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300 ${focusClassName}`}
        >
          hi@javiermorales.dev
        </a>
        <a
          href="https://www.linkedin.com/in/javierm42/"
          target="_blank"
          rel="noopener"
          className={secondaryClassName}
        >
          <LinkedInLogo aria-hidden className="w-4 h-4" />
          LinkedIn
        </a>
        <a
          href="https://github.com/JavierM42"
          target="_blank"
          rel="noopener"
          className={secondaryClassName}
        >
          <GitHubLogo aria-hidden className="w-5 h-5" />
          GitHub
        </a>
        <a href={site.resume} target="_blank" className={secondaryClassName}>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
          </svg>
          Resume (PDF)
        </a>
      </div>
    </div>
  </Section>
);
