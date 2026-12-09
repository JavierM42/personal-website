import Image from "next/image";
import { FC } from "react";

/** Who this portfolio belongs to, shown above the welcome heading */
export const IdentityCard: FC = () => (
  <div className="squircle-corners inline-flex items-center gap-6 p-4 pr-10 mb-12 text-left bg-white border shadow-sm border-neutral-200 dark:bg-neutral-900 dark:border-neutral-800 sm:gap-7 sm:p-5 sm:pr-12">
    <Image
      src="/javi.jpg"
      alt="Photo of Javier Morales"
      width={112}
      height={112}
      priority
      className="squircle object-cover w-24 h-24 sm:w-28 sm:h-28"
    />
    <div>
      <p className="m-0 text-2xl font-semibold leading-tight sm:text-3xl">
        Javier Morales
      </p>
      <p className="m-0 mt-1 text-base sm:text-lg text-neutral-500 dark:text-neutral-400">
        Software Engineer
      </p>
      <p className="inline-flex items-center gap-2 px-3 py-0.5 m-0 mt-3 text-sm font-medium rounded-full bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
        <span className="relative flex w-2 h-2" aria-hidden>
          <span className="absolute inset-0 rounded-full bg-emerald-500 opacity-60 motion-safe:animate-ping" />
          <span className="relative w-2 h-2 rounded-full bg-emerald-500" />
        </span>
        Open to work
      </p>
    </div>
  </div>
);
