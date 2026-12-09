import { useRouter } from "next/navigation";
import { FC, useState } from "react";
import { ClaudeCodeLogo } from "../../ClaudeCodeLogo";
import { ColorSchemeIcon } from "../../ColorSchemeIcon";
import { useColorScheme } from "../../useColorScheme";
import { SquircleToggle } from "./SquircleToggle";

export const ExperienceHero: FC = () => {
  const router = useRouter();
  const [isBeforeAi, setIsBeforeAi] = useState(false);
  const { colorScheme, toggleColorScheme } = useColorScheme();

  return (
    <section className="flex flex-col items-center justify-center min-h-[calc(100svh-4rem)] py-16 text-center">
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl text-balance">
        Welcome to my portfolio
      </h1>
      <p className="mt-4 mb-0 text-lg sm:text-xl text-neutral-500 dark:text-neutral-400">
        Choose your experience
      </p>
      <div className="flex flex-wrap justify-center gap-6 mt-14 sm:gap-10">
        <SquircleToggle
          label={isBeforeAi ? "Before AI" : "With AI"}
          icon={
            <ClaudeCodeLogo
              banned={isBeforeAi}
              className="w-10 h-10 sm:w-12 sm:h-12"
              gapClassName="stroke-white dark:stroke-neutral-900"
            />
          }
          isOn={isBeforeAi}
          onToggle={() => {
            // Show the switch flip, then go to the pre-AI version of the site
            setIsBeforeAi(true);
            router.push("/no-ai");
          }}
        />
        <SquircleToggle
          label={colorScheme === "dark" ? "Dark" : "Light"}
          icon={
            <ColorSchemeIcon
              colorScheme={colorScheme}
              className="w-9 h-9 sm:w-10 sm:h-10 stroke-current"
            />
          }
          isOn={colorScheme === "dark"}
          onToggle={toggleColorScheme}
        />
        <SquircleToggle label="Theme" isOn={false} />
      </div>
    </section>
  );
};
