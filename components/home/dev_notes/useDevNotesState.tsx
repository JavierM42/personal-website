import { useSearchParams } from "next/navigation";

// Callers need a <Suspense> boundary above them so the page stays statically
// rendered (https://nextjs.org/docs/app/api-reference/functions/use-search-params)
export const useDevNotesState = () => useSearchParams()?.get("notes") === "true";
