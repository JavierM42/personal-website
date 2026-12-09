import { FC } from "react";
import GitHubLogo from "../../../assets/github.svg";
import { SectionHeader } from "../SectionHeader";
import { projects } from "./projects";

/** Open source projects as cards, each linking to its repository */
export const OpenSource: FC = () => (
  <section className="max-w-4xl mx-auto">
    <SectionHeader
      id="open-source"
      heading="Open Source"
      count={projects.length}
    />
    <ul className="grid gap-4 p-0 m-0 list-none sm:grid-cols-2">
      {projects.map(({ name, repo, description }) => (
        <li key={repo} className="flex">
          <a
            href={`https://github.com/JavierM42/${repo}`}
            target="_blank"
            rel="noopener"
            className="squircle-corners group flex flex-col flex-1 gap-3 p-6 no-underline bg-white border border-neutral-200 text-neutral-900 transition-colors hover:bg-neutral-100 hover:border-neutral-300 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-800 dark:hover:border-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100"
          >
            <h3 className="m-0 font-mono text-base font-semibold break-all">
              {name}
            </h3>
            <p className="flex-1 m-0 leading-relaxed text-neutral-600 dark:text-neutral-400">
              {description}
            </p>
            <span className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
              <GitHubLogo aria-hidden className="w-4 h-4" />
              JavierM42/{repo}
              <span
                aria-hidden
                className="ml-auto transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  </section>
);
