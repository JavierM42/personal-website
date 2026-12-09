"use client";

import Layout from "../components/Layout";
import { About } from "../components/home/About";
import { Contact } from "../components/home/Contact";
import { BlogPosts } from "../components/home/blog_posts";
import { ExperienceHero } from "../components/home/hero/ExperienceHero";
import { OpenSource } from "../components/home/open_source/OpenSource";
import { WorkExperience } from "../components/home/work/WorkExperience";

export default function Home() {
  return (
    <Layout
      navbarContent={
        <div className="hidden md:contents">
          <a href="#about">About</a>
          <a href="#work-experience">Work</a>
          <a href="#open-source">Open Source</a>
          <a href="#blog">Blog</a>
          <a href="#contact">Contact</a>
        </div>
      }
    >
      <div
        data-scroll-snap
        className="relative flex flex-col max-w-[58rem] px-4 pt-16 mx-auto leading-loose"
      >
        <ExperienceHero />
        {/* One tall snap area: scrolling off the hero always lands here, right under the nav */}
        <div className="snap-start scroll-mt-14">
          <About />
          <main className="max-w-full mt-32 space-y-48 overflow-x-visible">
            <WorkExperience />
            <OpenSource />
            <BlogPosts />
            <Contact />
          </main>
        </div>
      </div>
    </Layout>
  );
}
