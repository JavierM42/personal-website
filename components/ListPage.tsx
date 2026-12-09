"use client";

import { FC, ReactNode } from "react";
import ChevronRight from "../public/chevron-right.svg";
import { ExperienceToggles } from "./experience/ExperienceToggles";
import Layout from "./Layout";

type Props = {
  heading: string;
  /** A line under the heading */
  intro: string;
  children: ReactNode;
};

/** A page with everything in one home section, such as all the blog posts */
export const ListPage: FC<Props> = ({ heading, intro, children }) => (
  <Layout
    navbarContent={
      <>
        <ChevronRight aria-hidden className="-mx-6 scale-50 shrink-0" />
        <span className="text-neutral-900 dark:text-neutral-100">
          {heading}
        </span>
      </>
    }
  >
    <ExperienceToggles alwaysInNav />
    <main className="max-w-4xl px-6 pt-36 pb-24 mx-auto">
      <h1 className="m-0 text-4xl font-semibold tracking-tight sm:text-5xl text-neutral-900 dark:text-neutral-100">
        {heading}
      </h1>
      <p className="max-w-2xl mt-4 mb-12 text-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
        {intro}
      </p>
      {children}
    </main>
  </Layout>
);
