import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { FC, ReactNode, Suspense } from "react";
import Switch from "../Switch";
import Link from "next/link";

type Props = {
  children?: ReactNode;
  /** Receives the element at the right end, see NavSlotContext */
  slotRef?: (element: HTMLElement | null) => void;
};

const DevNotesNavSwitch: FC = () => {
  const notes = useSearchParams()?.get("notes");

  return (
    <AnimatePresence>
      {notes && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Link href={`?notes=${notes !== "true"}`} scroll={false}>
            <Switch
              tooltip="Hide dev notes"
              tooltipPlacement="left"
              isOn={notes === "true"}
            />
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const NavBar: FC<Props> = ({ children, slotRef }) => {
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex items-center w-full gap-4 px-4 h-14 border-b border-neutral-200/70 bg-neutral-50/70 dark:border-neutral-800/70 dark:bg-neutral-950/70 backdrop-blur-sm">
      <div className="relative flex items-center flex-1 h-full gap-6 overflow-x-clip">
        <Link href="/">
          <span className="font-[Nunito] text-lg hover:underline text-primary cursor-pointer">
            javiermorales.dev
          </span>
        </Link>
        {children}
      </div>
      <Suspense fallback={null}>
        <DevNotesNavSwitch />
      </Suspense>
      <div ref={slotRef} className="flex items-center" />
    </header>
  );
};
