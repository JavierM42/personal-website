import { FC } from "react";
import { SectionHeader } from "./SectionHeader";

/** A short pitch for whoever's hiring, right after the hero */
export const About: FC = () => (
  <section className="max-w-2xl mx-auto">
    <SectionHeader id="about" heading="About" />
    <div className="space-y-4 text-lg leading-relaxed sm:text-xl text-neutral-700 dark:text-neutral-300">
      <p>
        I'm a frontend-focused software engineer with over seven years of
        experience building products for US companies, most recently at
        AirOps, an AI content platform ($40M Series B, 2025).
      </p>
      <p>
        I care about great user experiences and the systems behind them:
        design systems, healthy code patterns and AI features that people
        actually enjoy using.
      </p>
      <p>
        I'm looking for my next role on a product team that cares about the
        details.
      </p>
    </div>
  </section>
);
