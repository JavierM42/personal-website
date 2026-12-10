import { useReducedMotion } from "framer-motion";
import { FC, useRef } from "react";
import { ExperienceToggles } from "../../experience/ExperienceToggles";
import { NAV_HEIGHT } from "../../nav/NavSlot";
import { ContactDock } from "./ContactDock";
import { IdentityCard } from "./IdentityCard";
import { StartButton } from "./StartButton";
import { useContentSnap } from "./useContentSnap";
import { useIsPastHero } from "./useIsPastHero";
import { useReturnWhenSettled } from "./useReturnWhenSettled";

export const ExperienceHero: FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  // Toggles and contact links move out of the hero together
  const isPastHero = useIsPastHero(sectionRef);
  // The toggles come back once the hero is still, to land where it ends up
  const areTogglesInNav = useReturnWhenSettled(isPastHero);
  useContentSnap(sectionRef);

  // Scroll so the content after the hero starts right under the nav bar
  const scrollToContent = () => {
    const section = sectionRef.current;
    if (!section) return;
    window.scrollTo({
      top: section.getBoundingClientRect().bottom + window.scrollY - NAV_HEIGHT,
      behavior: shouldReduceMotion ? "instant" : "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      className="flex flex-col items-center justify-center min-h-[calc(100svh-4rem)] py-16 text-center snap-start scroll-mt-16"
    >
      <IdentityCard />
      <p className="m-0 text-lg sm:text-xl text-neutral-500 dark:text-neutral-400">
        Choose your experience
      </p>
      <ExperienceToggles isInNav={areTogglesInNav} />
      <div className="mt-16">
        <StartButton onClick={scrollToContent} />
      </div>
      <ContactDock isDocked={isPastHero} />
    </section>
  );
};
