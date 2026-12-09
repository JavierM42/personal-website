import { FC } from "react";
import GitHubLogo from "../../../assets/github.svg";
import { cardClassName, cardGridClassName } from "../cardClassName";
import { Project } from "./projects";

/** Open source projects as cards, each linking to its repository */
export const ProjectList: FC<{
  projects: Project[];
  isSingleColumn?: boolean;
}> = ({ projects, isSingleColumn = false }) => (
  <ul className={cardGridClassName(isSingleColumn)}>
    {projects.map(({ name, repo, description }) => (
      <li key={repo} className="flex">
        <a
          href={`https://github.com/JavierM42/${repo}`}
          target="_blank"
          rel="noopener"
          className={cardClassName}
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
);
