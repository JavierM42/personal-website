import classNames from "classnames";
import Image from "next/image";
import { FC, useEffect, useRef, useState } from "react";
import { RubikCube } from "./RubikCube";

/** The rest of my title, after "Software Engineer &", one at a time */
const ASIDES = [
  "Age of Empires II Enjoyer",
  "Amateur Musician",
  "Board Game Enthusiast",
  "Fan of Rubik's Cubes",
  "Frequent Concert-Goer",
  "Traveler at Heart",
];

/** Shown with the old site's cube, to play with, in place of my photo */
const CUBE_ASIDE = "Fan of Rubik's Cubes";

/** Zooms my photo out to the view behind me */
const TRAVEL_ASIDE = "Traveler at Heart";

/**
 * The photo is the whole view; the card shows my face, scaled up from a
 * point picked so the face fills it, and zooms out to the view when it
 * travels. For a face at [a, a + 1/scale] of the photo (each axis), that
 * point is scale × a / (scale − 1).
 */
const FACE_ZOOM = {
  scale: 1.6,
  transformOrigin: "50.8% 94.7%",
};

const Chevron: FC<{ direction: "left" | "right" }> = ({ direction }) => (
  <svg
    viewBox="0 0 24 24"
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={direction === "left" ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
  </svg>
);

/** How long each one shows while the card is hovered */
const CYCLE_MS = 2600;

/**
 * Who this portfolio belongs to, at the top of the hero; the name is the
 * page's heading. Hovering the card reveals the rest of its title, in room
 * the card keeps for it, so nothing moves (see .identity-aside in
 * app/globals.css). It cycles through a few while hovered, and the next
 * hover picks up where the last left off, from a random start each visit;
 * it holds while the pointer is on the cube, and for good once the cube is
 * played with, keeping it out, until the chevrons move on. Those go through
 * them by hand, with a mouse; without hover, a first tap reveals it and each
 * tap after moves on.
 */
export const IdentityCard: FC = () => {
  const [index, setIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [canHover, setCanHover] = useState(true);
  // Without hover: tapped once, so the rest of the title shows
  const [isRevealed, setIsRevealed] = useState(false);
  // Played with the cube: it stays, and the titles stop
  const [hasPlayed, setHasPlayed] = useState(false);
  const advanceTimeout = useRef(0);
  // Bumped when the chevrons switch, so the next turn waits a full cycle
  const [cycleKey, setCycleKey] = useState(0);
  // A fresh cube, scrambled to solve again, each time it comes in
  const [cubeKey, setCubeKey] = useState(0);
  // The cube's title waits for it to solve itself before moving on
  const [isCubeSolved, setIsCubeSolved] = useState(false);
  const aside = ASIDES[index];
  // The card shows the rest of its title only while hovered, where it can be
  const isShown = isHovered || isRevealed;
  const isCube = aside === CUBE_ASIDE && (isShown || hasPlayed);
  const isTraveling = aside === TRAVEL_ASIDE && isShown && !hasPlayed;

  useEffect(() => {
    if (!isCube) return;
    setCubeKey((key) => key + 1);
    setIsCubeSolved(false);
  }, [isCube]);

  const advance = () => setIndex((index) => (index + 1) % ASIDES.length);
  const step = (by: 1 | -1) => {
    setIndex((index) => (index + by + ASIDES.length) % ASIDES.length);
    setCycleKey((key) => key + 1);
    // Moving on from a cube played with lets it go, and the titles turn again
    setHasPlayed(false);
  };

  useEffect(() => {
    setCanHover(window.matchMedia("(hover: hover)").matches);
    // After hydration: the server can't pick the same one
    setIndex(Math.floor(Math.random() * ASIDES.length));
  }, []);

  useEffect(() => {
    if (!isHovered || isPlaying || hasPlayed || (isCube && !isCubeSolved))
      return;
    const interval = window.setInterval(advance, CYCLE_MS);
    return () => window.clearInterval(interval);
  }, [isHovered, isPlaying, hasPlayed, isCube, isCubeSolved, cycleKey]);

  useEffect(() => () => window.clearTimeout(advanceTimeout.current), []);

  return (
    <div
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        window.clearTimeout(advanceTimeout.current);
        setIsHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        setIsHovered(false);
        setIsPlaying(false);
        if (hasPlayed) return;
        // Once hidden, so the next hover shows the next one
        advanceTimeout.current = window.setTimeout(advance, 300);
      }}
      onClick={() => {
        if (canHover || hasPlayed) return;
        if (isRevealed) advance();
        else setIsRevealed(true);
      }}
      className={classNames(
        "group relative squircle-corners inline-flex max-w-full items-center gap-5 p-5 pr-8 mb-20 text-left bg-white border shadow-sm border-neutral-200 dark:bg-neutral-900 dark:border-neutral-800 sm:gap-7 sm:pr-12",
        // Keeps the rest of the title out, see .identity-aside
        hasPlayed && "identity-pinned",
        isRevealed && "identity-revealed",
      )}
    >
      <div className="relative shrink-0 w-20 h-20 min-[375px]:w-24 min-[375px]:h-24 sm:w-28 sm:h-28">
        <div
          className={classNames(
            "squircle overflow-hidden w-full h-full transition-[opacity,scale] duration-300",
            isCube && "opacity-0 scale-75",
          )}
        >
          <Image
            src="/javi-travel.webp"
            alt={
              isTraveling
                ? "Photo of Javier Morales on a hilltop above the sea"
                : "Photo of Javier Morales"
            }
            // Big enough to stay sharp zoomed in on the face
            width={336}
            height={336}
            priority
            style={isTraveling ? undefined : FACE_ZOOM}
            // Its own layer from the start, so the zoom doesn't begin with a pop
            // as it gets one; moving at once and settling slowly
            className="object-cover w-full h-full will-change-[scale] transition-[scale] duration-1000 ease-[cubic-bezier(0.25,0.8,0.25,1)] motion-reduce:transition-none"
          />
        </div>
        {/* Clicks here turn the cube, not the title */}
        <div
          inert={!isCube}
          onPointerEnter={() => setIsPlaying(true)}
          onPointerLeave={() => setIsPlaying(false)}
          onClick={(event) => event.stopPropagation()}
          className={classNames(
            "absolute inset-0 transition-[opacity,rotate,scale] duration-300",
            isCube
              ? "opacity-100"
              : "opacity-0 -rotate-90 scale-75 pointer-events-none",
          )}
        >
          {cubeKey > 0 && (
            <RubikCube
              key={cubeKey}
              onSolved={() => setIsCubeSolved(true)}
              onPlay={() => setHasPlayed(true)}
            />
          )}
        </div>
      </div>
      <div>
        <h1 className="identity-name m-0 text-2xl font-semibold leading-tight tracking-normal sm:text-3xl">
          Javier Morales
        </h1>
        <p className="m-0 mt-1 text-base sm:text-lg text-neutral-500 dark:text-neutral-400">
          Software Engineer <span className="identity-aside">&</span>
          <br />
          {/* All of them in one cell, so the card is as wide as the longest */}
          <span className="identity-aside identity-aside-line">
            {ASIDES.map((text) => (
              <span
                key={text}
                aria-hidden={text !== aside || undefined}
                className={classNames(
                  "[grid-area:1/1] min-[375px]:whitespace-nowrap",
                  text === aside ? "identity-aside-current" : "invisible",
                )}
              >
                {text}
              </span>
            ))}
          </span>
        </p>
      </div>
      {/* With a mouse: to go through them by hand, while they show */}
      {canHover && (
        <div className="absolute bottom-2 right-2 flex opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
          {(
            [
              [-1, "left", "Previous"],
              [1, "right", "Next"],
            ] as const
          ).map(([by, direction, label]) => (
            <button
              key={direction}
              type="button"
              aria-label={`${label} title`}
              onClick={() => step(by)}
              className="flex items-center justify-center w-7 h-7 rounded-full text-neutral-400 transition-colors hover:text-neutral-900 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-100 dark:hover:bg-neutral-800 dark:focus-visible:outline-neutral-100"
            >
              <Chevron direction={direction} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
