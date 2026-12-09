import { FC } from "react";
import { Section } from "../Section";
import { SeeAllLink } from "../SeeAllLink";
import { ProjectList } from "./ProjectList";
import { projects } from "./projects";

/** The first few projects; the rest are on /open-source */
export const OpenSource: FC = () => (
  <Section id="open-source" heading="Open source" count={projects.length}>
    <ProjectList projects={projects.slice(0, 2)} />
    <SeeAllLink href="/open-source">
      {`All ${projects.length} projects`}
    </SeeAllLink>
  </Section>
);
