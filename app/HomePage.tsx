"use client";

import Layout from "../components/Layout";
import { NavMenu } from "../components/nav/NavMenu";
import { About } from "../components/home/About";
import { Contact } from "../components/home/Contact";
import { BlogPosts } from "../components/home/blog_posts";
import { ExperienceHero } from "../components/home/hero/ExperienceHero";
import { OpenSource } from "../components/home/open_source/OpenSource";
import { WorkExperience } from "../components/home/work/WorkExperience";

/** The page's sections, for the nav */
const sections = [
  { href: "#about", label: "About" },
  { href: "#work-experience", label: "Work experience" },
  { href: "#open-source", label: "Open source" },
  { href: "#blog", label: "Blog" },
  { href: "#contact", label: "Contact" },
];

export default function Home() {
  return (
    <Layout
      navbarMenu={<NavMenu links={sections} />}
      navbarContent={
        <div className="hidden md:contents">
          {sections.map(({ href, label }) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </div>
      }
    >
      <div
        data-scroll-snap
        className="relative flex flex-col max-w-4xl px-4 pt-16 mx-auto min-[375px]:px-6"
      >
        <ExperienceHero />
        {/* One tall snap area: scrolling off the hero always lands here, right under the nav */}
        <main className="pb-24 snap-start scroll-mt-14 divide-y divide-neutral-200 dark:divide-neutral-800">
          <About />
          <WorkExperience />
          <OpenSource />
          <BlogPosts />
          <Contact />
        </main>
      </div>
    </Layout>
  );
}
