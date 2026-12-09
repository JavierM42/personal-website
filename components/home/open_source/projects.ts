export type Project = {
  name: string;
  /** The repository under github.com/JavierM42 */
  repo: string;
  description: string;
};

export const projects: Project[] = [
  {
    name: "tailwind-material-colors",
    repo: "tailwind-material-colors",
    description:
      "A TailwindCSS Plugin to generate dynamic color themes according to the Material Design guidelines.",
  },
  {
    name: "react-line-wrapping-input",
    repo: "react-line-wrapping-input",
    description:
      "A customizable input-like component with line wrapping and autosizing.",
  },
  {
    name: "tailwindcss-color-mix",
    repo: "tailwindcss-color-mix",
    description:
      "A TailwindCSS Plugin to mix colors at runtime using the CSS color-mix function.",
  },
  {
    name: "tailwind-material-surfaces",
    repo: "tailwind-material-surfaces",
    description:
      "A TailwindCSS Plugin that integrates Material Design interaction states into Tailwind.",
  },
  {
    name: "tailwind-mode-aware-colors",
    repo: "tailwind-mode-aware-colors",
    description:
      "A TailwindCSS Plugin to style light and dark modes with a single class.",
  },
  {
    name: "react-selection-manager",
    repo: "react-selection-manager",
    description:
      "A tiny selection management library with support for keyboard modifiers.",
  },
  {
    name: "MTGBarato",
    repo: "mtgbarato",
    description:
      "I built a simple web app to help my local trading card game community.",
  },
];
