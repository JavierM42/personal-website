import { Transition, useReducedMotion } from "framer-motion";

/** The wait between one item setting off and the next */
const STAGGER_S = 0.06;

/**
 * How the toggles and contact links move between the hero and their docked
 * spots, the nav bar and the corner: unhurried and without overshoot, as
 * they travel far and change size on the way. Each sets off a little after
 * the one before it, by its order (see dockTransitionAt), so they travel as
 * a line rather than as one jolt.
 */
export const useDockTransition = (order = 0): Transition =>
  dockTransitionAt(useBaseDockTransition(), order);

/** The transition before any stagger, for a list to stagger itself */
export const useBaseDockTransition = (): Transition =>
  useReducedMotion()
    ? { duration: 0 }
    : { type: "spring", duration: 0.75, bounce: 0 };

/** A transition set off at its place in the line; instant ones stay instant */
export const dockTransitionAt = (
  transition: Transition,
  order: number,
): Transition =>
  transition.duration === 0
    ? transition
    : { ...transition, delay: order * STAGGER_S };
