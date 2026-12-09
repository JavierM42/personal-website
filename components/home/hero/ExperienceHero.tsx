import { FC } from "react";
import { ExperienceToggles } from "../../experience/ExperienceToggles";

export const ExperienceHero: FC = () => {
  return (
    <section className="flex flex-col items-center justify-center min-h-[calc(100svh-4rem)] py-16 text-center">
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl text-balance">
        Welcome to my portfolio
      </h1>
      <p className="mt-4 mb-0 text-lg sm:text-xl text-neutral-500 dark:text-neutral-400">
        Choose your experience
      </p>
      <ExperienceToggles />
    </section>
  );
};
