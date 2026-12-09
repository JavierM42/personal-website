import classNames from "classnames";
import { FC, ReactNode } from "react";

type Props = {
  /** Shown centered below the squircle; also the switch's accessible name */
  label: string;
  /** Shown centered inside the squircle */
  icon?: ReactNode;
  isOn: boolean;
  /** Leave out for a toggle that does nothing yet */
  onToggle?: () => void;
};

export const SquircleToggle: FC<Props> = ({ label, icon, isOn, onToggle }) => {
  const isDisabled = !onToggle;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-disabled={isDisabled || undefined}
      onClick={onToggle}
      className={classNames(
        "group flex flex-col items-center gap-3 focus-visible:outline-hidden",
        isDisabled && "cursor-default"
      )}
    >
      <span
        className={classNames(
          "squircle flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24",
          "bg-white border border-neutral-200 text-neutral-900 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
          "transition-[background-color,border-color,transform] duration-200",
          "group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-neutral-900 dark:group-focus-visible:outline-neutral-100",
          !isDisabled &&
            "group-hover:bg-neutral-100 group-hover:border-neutral-300 dark:group-hover:bg-neutral-800 dark:group-hover:border-neutral-700 group-active:scale-95"
        )}
      >
        {icon}
      </span>
      <span className="text-sm text-neutral-600 dark:text-neutral-400">
        {label}
      </span>
    </button>
  );
};
