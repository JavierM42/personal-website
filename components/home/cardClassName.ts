/** A bordered card that is itself a link, shared by the project and post cards */
export const cardClassName =
  "squircle-corners group flex flex-col flex-1 gap-3 p-6 no-underline bg-white border border-neutral-200 text-neutral-900 transition-colors hover:bg-neutral-100 hover:border-neutral-300 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-800 dark:hover:border-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100";

/** The grid the cards sit in: two columns on the home page, one on a full list */
export const cardGridClassName = (isSingleColumn: boolean) =>
  `grid gap-4 p-0 m-0 list-none ${isSingleColumn ? "" : "sm:grid-cols-2"}`;
