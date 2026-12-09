import type { Metadata } from "next";
import { ProjectList } from "../../components/home/open_source/ProjectList";
import { projects } from "../../components/home/open_source/projects";
import { ListPage } from "../../components/ListPage";

export const metadata: Metadata = {
  title: "Open source | Javier Morales",
  description: "Libraries and tools I've published on GitHub.",
};

export default function Page() {
  return (
    <ListPage
      heading="Open source"
      intro="Libraries and tools I've published on GitHub."
    >
      <ProjectList projects={projects} isSingleColumn />
    </ListPage>
  );
}
