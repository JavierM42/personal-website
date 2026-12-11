import { useMergeRefs } from "@floating-ui/react";
import { animate, useReducedMotion } from "framer-motion";
import { FC, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useSwipeable } from "react-swipeable";

/*
 * The Rubik's cube from the old site's hero (see
 * no-ai/components/home/hero/RubikCube.tsx), small enough to stand in for my
 * photo on the name card: its front face, solving itself as it comes in,
 * then turned with the buttons round it or by swiping, in 2D transforms on
 * SVG paths. The moves are the old cube's, its turns redrawn to look like a
 * cube turning; its white tiles are cut from my photo.
 */

type CubeState = Record<Face, Record<Tile, FaceColor>>;

const INITIAL_CUBE_STATE: CubeState = {
  front: {
    topLeft: "orange",
    topCenter: "orange",
    topRight: "yellow",
    centerLeft: "white",
    centerCenter: "green",
    centerRight: "red",
    bottomLeft: "green",
    bottomCenter: "blue",
    bottomRight: "yellow",
  },
  right: {
    topLeft: "blue",
    topCenter: "white",
    topRight: "yellow",
    centerLeft: "green",
    centerCenter: "red",
    centerRight: "orange",
    bottomLeft: "orange",
    bottomCenter: "blue",
    bottomRight: "red",
  },
  back: {
    topLeft: "red",
    topCenter: "yellow",
    topRight: "white",
    centerLeft: "white",
    centerCenter: "blue",
    centerRight: "yellow",
    bottomLeft: "white",
    bottomCenter: "white",
    bottomRight: "white",
  },
  left: {
    topLeft: "orange",
    topCenter: "yellow",
    topRight: "yellow",
    centerLeft: "red",
    centerCenter: "orange",
    centerRight: "red",
    bottomLeft: "orange",
    bottomCenter: "green",
    bottomRight: "red",
  },
  top: {
    topLeft: "green",
    topCenter: "blue",
    topRight: "green",
    centerLeft: "green",
    centerCenter: "white",
    centerRight: "blue",
    bottomLeft: "blue",
    bottomCenter: "yellow",
    bottomRight: "red",
  },
  bottom: {
    topLeft: "white",
    topCenter: "red",
    topRight: "green",
    centerLeft: "orange",
    centerCenter: "yellow",
    centerRight: "orange",
    bottomLeft: "blue",
    bottomCenter: "green",
    bottomRight: "blue",
  },
};

type Face = "front" | "right" | "back" | "left" | "top" | "bottom";

const SOLVED_COLOR: Record<Face, FaceColor> = {
  front: "white",
  right: "green",
  back: "yellow",
  left: "blue",
  top: "red",
  bottom: "orange",
};

const isSolved: (cubeState: CubeState) => boolean = (cubeState) =>
  Object.entries(cubeState).every(([face, tiles]) =>
    Object.entries(tiles).every(
      ([, color]) => color === SOLVED_COLOR[face as Face],
    ),
  );

const MOVE_DURATION = 0.4;
const AUTOMATIC_MOVE_DURATION = 0.2;

export type Tile =
  | "topLeft"
  | "topCenter"
  | "topRight"
  | "centerLeft"
  | "centerCenter"
  | "centerRight"
  | "bottomLeft"
  | "bottomCenter"
  | "bottomRight";

type Direction = "up" | "down" | "left" | "right";

type VerticalLayer = "L" | "M" | "R";
type HorizontalLayer = "U" | "E" | "D";

export type FaceColor =
  "red" | "orange" | "blue" | "green" | "yellow" | "white";

const FACE_CLASSNAME: Record<FaceColor, string> = {
  red: "fill-[#ff7645]",
  orange: "fill-[#f6ad55]",
  blue: "fill-[#4751d8]",
  green: "fill-[#04bc6c]",
  yellow: "fill-[#f0e513]",
  white: "fill-[url(#rubik-photo)]",
};

type Position = {
  x: number;
  y: number;
};

const TILE_CENTERS: Record<Tile, Position> = {
  topLeft: { x: 30, y: 30 },
  topCenter: { x: 50, y: 30 },
  topRight: { x: 70, y: 30 },
  centerLeft: { x: 30, y: 50 },
  centerCenter: { x: 50, y: 50 },
  centerRight: { x: 70, y: 50 },
  bottomLeft: { x: 30, y: 70 },
  bottomCenter: { x: 50, y: 70 },
  bottomRight: { x: 70, y: 70 },
};

const tileCenter = (tile: Tile) => TILE_CENTERS[tile];

const tileOffsetFromCenter = (tile: Tile) => ({
  x: tileCenter(tile).x - 50,
  y: tileCenter(tile).y - 50,
});

const TILE_SIZE = 20;
const TILE_SPACING = 1;
const SMALL_TILE_RADIUS = 0.5;
const LARGE_TILE_RADIUS = 3;
const tilePath: (tile: Tile) => string = (tile) => {
  const center = tileCenter(tile);
  const topLeftRadius = [
    "centerCenter",
    "centerRight",
    "bottomCenter",
  ].includes(tile)
    ? LARGE_TILE_RADIUS
    : SMALL_TILE_RADIUS;
  const topRightRadius = [
    "centerCenter",
    "centerLeft",
    "bottomCenter",
  ].includes(tile)
    ? LARGE_TILE_RADIUS
    : SMALL_TILE_RADIUS;
  const bottomLeftRadius = [
    "centerCenter",
    "topCenter",
    "centerRight",
  ].includes(tile)
    ? LARGE_TILE_RADIUS
    : SMALL_TILE_RADIUS;
  const bottomRightRadius = [
    "centerCenter",
    "centerLeft",
    "topCenter",
  ].includes(tile)
    ? LARGE_TILE_RADIUS
    : SMALL_TILE_RADIUS;
  return `M${center.x - (TILE_SIZE - TILE_SPACING) / 2 + topLeftRadius},${
    center.y - (TILE_SIZE - TILE_SPACING) / 2
  }h${
    TILE_SIZE - TILE_SPACING - topLeftRadius - topRightRadius
  }a${topRightRadius} ${topRightRadius} 0 0 1 ${topRightRadius} ${topRightRadius}v${
    TILE_SIZE - TILE_SPACING - topRightRadius - bottomRightRadius
  }a${bottomRightRadius} ${bottomRightRadius} 0 0 1 ${-bottomRightRadius} ${bottomRightRadius}h-${
    TILE_SIZE - TILE_SPACING - bottomRightRadius - bottomLeftRadius
  }a${bottomLeftRadius} ${bottomLeftRadius} 0 0 1 ${-bottomLeftRadius} ${-bottomLeftRadius}v${
    -TILE_SIZE + TILE_SPACING + bottomLeftRadius + topLeftRadius
  }a${topLeftRadius} ${topLeftRadius} 0 0 1 ${topLeftRadius} ${-topLeftRadius}z`;
};

/** Half the face's side: it's drawn from 20 to 80, round 50 */
const HALF_SIDE = 30;

/**
 * A turning layer, seen head on, as a cube turning by an angle: the face
 * leaving, angle 0 to 90°, narrows to cos(angle) and slides off toward one
 * side, and the one coming in widens to sin(angle) behind it, their edges
 * always meeting. Gives each tile's move along the turn and its scale
 * across it, from where it's drawn, scaling round its own middle.
 */
const turnStep = (
  offset: number,
  angle: number,
  sign: 1 | -1,
  isIncoming: boolean,
) => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return isIncoming
    ? { shift: -sign * HALF_SIDE * cos + offset * (sin - 1), scale: sin }
    : { shift: sign * HALF_SIDE * sin + offset * (cos - 1), scale: cos };
};

const LAYER_TILES: Record<HorizontalLayer | VerticalLayer, [Tile, Tile, Tile]> =
  {
    U: ["topLeft", "topCenter", "topRight"],
    E: ["centerLeft", "centerCenter", "centerRight"],
    D: ["bottomLeft", "bottomCenter", "bottomRight"],
    L: ["topLeft", "centerLeft", "bottomLeft"],
    M: ["topCenter", "centerCenter", "bottomCenter"],
    R: ["topRight", "centerRight", "bottomRight"],
  };

const CARTESIAN_DIRECTIONS: Record<
  HorizontalLayer | VerticalLayer,
  Record<"clockwise" | "counterclockwise", Direction>
> = {
  U: { clockwise: "left", counterclockwise: "right" },
  E: { clockwise: "right", counterclockwise: "left" },
  D: { clockwise: "right", counterclockwise: "left" },
  L: { clockwise: "down", counterclockwise: "up" },
  M: { clockwise: "down", counterclockwise: "up" },
  R: { clockwise: "up", counterclockwise: "down" },
};

const Chevron: FC<{ rotation: number }> = ({ rotation }) => (
  <svg
    viewBox="0 0 10 10"
    className="w-2.5 h-2.5"
    style={{ rotate: `${rotation}deg` }}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="m3.5 2 3 3-3 3" />
  </svg>
);

/** An arrow curling back round, to undo the moves */
const UndoIcon: FC = () => (
  <svg
    viewBox="0 0 10 10"
    className="w-2.5 h-2.5"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M2.3 4.2a3 3 0 1 1 .4 2.6" />
    <path d="M2 1.8v2.6h2.6" />
  </svg>
);

/** The old cube's opening moves: they solve its scramble, showing my photo */
const SOLVE: {
  layer: HorizontalLayer | VerticalLayer;
  direction: "clockwise" | "counterclockwise";
}[] = [
  { layer: "U", direction: "counterclockwise" },
  { layer: "M", direction: "counterclockwise" },
  { layer: "M", direction: "counterclockwise" },
  { layer: "D", direction: "clockwise" },
  { layer: "L", direction: "clockwise" },
  { layer: "U", direction: "counterclockwise" },
  { layer: "R", direction: "clockwise" },
  { layer: "D", direction: "clockwise" },
  { layer: "E", direction: "counterclockwise" },
  { layer: "M", direction: "counterclockwise" },
];

/** How long the cube shows its scramble before solving it, in ms */
const SOLVE_DELAY_MS = 450;

/** Where a tile row or column's middle is, as a share of the cube's box */
const LAYER_OFFSETS = ["17.7%", "50%", "82.3%"];

/** The buttons round the face: a pair for each row and column */
const MOVE_BUTTONS: {
  layer: HorizontalLayer | VerticalLayer;
  direction: "clockwise" | "counterclockwise";
  side: "left" | "right" | "top" | "bottom";
  offset: string;
}[] = [
  {
    layer: "U",
    direction: "clockwise",
    side: "left",
    offset: LAYER_OFFSETS[0],
  },
  {
    layer: "E",
    direction: "counterclockwise",
    side: "left",
    offset: LAYER_OFFSETS[1],
  },
  {
    layer: "D",
    direction: "counterclockwise",
    side: "left",
    offset: LAYER_OFFSETS[2],
  },
  {
    layer: "U",
    direction: "counterclockwise",
    side: "right",
    offset: LAYER_OFFSETS[0],
  },
  {
    layer: "E",
    direction: "clockwise",
    side: "right",
    offset: LAYER_OFFSETS[1],
  },
  {
    layer: "D",
    direction: "clockwise",
    side: "right",
    offset: LAYER_OFFSETS[2],
  },
  {
    layer: "L",
    direction: "counterclockwise",
    side: "top",
    offset: LAYER_OFFSETS[0],
  },
  {
    layer: "M",
    direction: "counterclockwise",
    side: "top",
    offset: LAYER_OFFSETS[1],
  },
  { layer: "R", direction: "clockwise", side: "top", offset: LAYER_OFFSETS[2] },
  {
    layer: "L",
    direction: "clockwise",
    side: "bottom",
    offset: LAYER_OFFSETS[0],
  },
  {
    layer: "M",
    direction: "clockwise",
    side: "bottom",
    offset: LAYER_OFFSETS[1],
  },
  {
    layer: "R",
    direction: "counterclockwise",
    side: "bottom",
    offset: LAYER_OFFSETS[2],
  },
];

/** Which way each side's chevrons point: away from the face */
const CHEVRON_ROTATION = { left: 180, right: 0, top: -90, bottom: 90 };

/** How far outside the cube's box the buttons' middles sit, in pixels */
const BUTTON_OUTSET = -10;

/** The buttons, themed like the other squircle buttons */
const buttonClassName =
  "squircle absolute flex items-center justify-center w-4 h-4 transition-opacity duration-300 starting:opacity-0 -translate-x-1/2 -translate-y-1/2 bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100";

const buttonPosition = (
  side: "left" | "right" | "top" | "bottom",
  offset: string,
) =>
  side === "left"
    ? { left: BUTTON_OUTSET, top: offset }
    : side === "right"
      ? { left: `calc(100% - ${BUTTON_OUTSET}px)`, top: offset }
      : side === "top"
        ? { left: offset, top: BUTTON_OUTSET }
        : { left: offset, top: `calc(100% - ${BUTTON_OUTSET}px)` };

type Props = {
  /** Once it's solved itself, and its controls show */
  onSolved?: () => void;
  /** When it's first played with: turned, swiped or undone */
  onPlay?: () => void;
};

export const RubikCube: FC<Props> = ({ onSolved, onPlay }) => {
  const shouldReduceMotion = useReducedMotion();
  // The tiles in place, and three for the layer's next face, turning in
  const tileRefs = useRef<Partial<Record<Tile, SVGPathElement | null>>>({});
  const incomingRefs = useRef<(SVGPathElement | null)[]>([]);

  const [isTurning, setIsTurning] = useState(false);

  const turn = async (
    layer: HorizontalLayer | VerticalLayer,
    turnDirection: "clockwise" | "counterclockwise",
    duration = MOVE_DURATION,
  ) => {
    setIsTurning(true);
    const direction = CARTESIAN_DIRECTIONS[layer][turnDirection];
    const tiles = LAYER_TILES[layer];
    const futureCubeState = getNewCubeState(layer, turnDirection);
    const isHorizontal = direction === "left" || direction === "right";
    const sign = direction === "right" || direction === "down" ? 1 : -1;
    const axis = isHorizontal ? "X" : "Y";
    const offsetOf = (tile: Tile) =>
      isHorizontal
        ? tileOffsetFromCenter(tile).x
        : tileOffsetFromCenter(tile).y;

    const leaving = tiles.map((tile) => tileRefs.current[tile]);
    const incoming = incomingRefs.current;
    const place = (
      path: SVGPathElement | null | undefined,
      step: { shift: number; scale: number },
    ) => {
      if (path)
        path.style.transform = `translate${axis}(${step.shift}px) scale${axis}(${step.scale})`;
    };

    if (!shouldReduceMotion) {
      tiles.forEach((tile, index) => {
        const path = incoming[index];
        if (!path) return;
        path.setAttribute("d", tilePath(tile));
        path.setAttribute("class", FACE_CLASSNAME[futureCubeState.front[tile]]);
        place(path, turnStep(offsetOf(tile), 0, sign, true));
      });
      await animate(0, Math.PI / 2, {
        duration,
        ease: "easeInOut",
        onUpdate: (angle) =>
          tiles.forEach((tile, index) => {
            const offset = offsetOf(tile);
            place(leaving[index], turnStep(offset, angle, sign, false));
            place(incoming[index], turnStep(offset, angle, sign, true));
          }),
      });
    }

    // The new face in place, and the turning tiles back, in one frame
    flushSync(() => setCubeState(futureCubeState));
    leaving.forEach((path) => path?.style.removeProperty("transform"));
    incoming.forEach((path) => path?.setAttribute("d", ""));

    setTimeout(
      () => setIsTurning(false),
      shouldReduceMotion ? duration * 1000 : 0,
    );
  };

  const [cubeState, setCubeState] = useState(INITIAL_CUBE_STATE);

  const getNewCubeState = (
    layer: HorizontalLayer | VerticalLayer,
    turnDirection: "clockwise" | "counterclockwise",
  ) => {
    const prime = turnDirection === "counterclockwise";
    const s = cubeState;

    return layer === "R"
      ? {
          ...s,
          front: {
            ...s.front,
            topRight: prime ? s.top.topRight : s.bottom.topRight,
            centerRight: prime ? s.top.centerRight : s.bottom.centerRight,
            bottomRight: prime ? s.top.bottomRight : s.bottom.bottomRight,
          },
          top: {
            ...s.top,
            topRight: prime ? s.back.bottomLeft : s.front.topRight,
            centerRight: prime ? s.back.centerLeft : s.front.centerRight,
            bottomRight: prime ? s.back.topLeft : s.front.bottomRight,
          },
          back: {
            ...s.back,
            topLeft: prime ? s.bottom.bottomRight : s.top.bottomRight,
            centerLeft: prime ? s.bottom.centerRight : s.top.centerRight,
            bottomLeft: prime ? s.bottom.topRight : s.top.topRight,
          },
          bottom: {
            ...s.bottom,
            topRight: prime ? s.front.topRight : s.back.bottomLeft,
            centerRight: prime ? s.front.centerRight : s.back.centerLeft,
            bottomRight: prime ? s.front.bottomRight : s.back.topLeft,
          },
          right: {
            topLeft: prime ? s.right.topRight : s.right.bottomLeft,
            topCenter: prime ? s.right.centerRight : s.right.centerLeft,
            topRight: prime ? s.right.bottomRight : s.right.topLeft,
            centerLeft: prime ? s.right.topCenter : s.right.bottomCenter,
            centerCenter: s.right.centerCenter,
            centerRight: prime ? s.right.bottomCenter : s.right.topCenter,
            bottomLeft: prime ? s.right.topLeft : s.right.bottomRight,
            bottomCenter: prime ? s.right.centerLeft : s.right.centerRight,
            bottomRight: prime ? s.right.bottomLeft : s.right.topRight,
          },
        }
      : layer === "L"
        ? {
            ...s,
            front: {
              ...s.front,
              topLeft: prime ? s.bottom.topLeft : s.top.topLeft,
              centerLeft: prime ? s.bottom.centerLeft : s.top.centerLeft,
              bottomLeft: prime ? s.bottom.bottomLeft : s.top.bottomLeft,
            },
            top: {
              ...s.top,
              topLeft: prime ? s.front.topLeft : s.back.bottomRight,
              centerLeft: prime ? s.front.centerLeft : s.back.centerRight,
              bottomLeft: prime ? s.front.bottomLeft : s.back.topRight,
            },
            back: {
              ...s.back,
              topRight: prime ? s.top.bottomLeft : s.bottom.bottomLeft,
              centerRight: prime ? s.top.centerLeft : s.bottom.centerLeft,
              bottomRight: prime ? s.top.topLeft : s.bottom.topLeft,
            },
            bottom: {
              ...s.bottom,
              topLeft: prime ? s.back.bottomRight : s.front.topLeft,
              centerLeft: prime ? s.back.centerRight : s.front.centerLeft,
              bottomLeft: prime ? s.back.topRight : s.front.bottomLeft,
            },
            left: {
              topLeft: prime ? s.left.topRight : s.left.bottomLeft,
              topCenter: prime ? s.left.centerRight : s.left.centerLeft,
              topRight: prime ? s.left.bottomRight : s.left.topLeft,
              centerLeft: prime ? s.left.topCenter : s.left.bottomCenter,
              centerCenter: s.left.centerCenter,
              centerRight: prime ? s.left.bottomCenter : s.left.topCenter,
              bottomLeft: prime ? s.left.topLeft : s.left.bottomRight,
              bottomCenter: prime ? s.left.centerLeft : s.left.centerRight,
              bottomRight: prime ? s.left.bottomLeft : s.left.topRight,
            },
          }
        : layer === "M"
          ? {
              ...s,
              front: {
                ...s.front,
                topCenter: prime ? s.bottom.topCenter : s.top.topCenter,
                centerCenter: prime
                  ? s.bottom.centerCenter
                  : s.top.centerCenter,
                bottomCenter: prime
                  ? s.bottom.bottomCenter
                  : s.top.bottomCenter,
              },
              top: {
                ...s.top,
                topCenter: prime ? s.front.topCenter : s.back.bottomCenter,
                centerCenter: prime
                  ? s.front.centerCenter
                  : s.back.centerCenter,
                bottomCenter: prime ? s.front.bottomCenter : s.back.topCenter,
              },
              back: {
                ...s.back,
                topCenter: prime ? s.top.bottomCenter : s.bottom.bottomCenter,
                centerCenter: prime
                  ? s.top.centerCenter
                  : s.bottom.centerCenter,
                bottomCenter: prime ? s.top.topCenter : s.bottom.topCenter,
              },
              bottom: {
                ...s.bottom,
                topCenter: prime ? s.back.bottomCenter : s.front.topCenter,
                centerCenter: prime
                  ? s.back.centerCenter
                  : s.front.centerCenter,
                bottomCenter: prime ? s.back.topCenter : s.front.bottomCenter,
              },
            }
          : layer === "U"
            ? {
                ...s,
                front: {
                  ...s.front,
                  topRight: prime ? s.left.topRight : s.right.topRight,
                  topCenter: prime ? s.left.topCenter : s.right.topCenter,
                  topLeft: prime ? s.left.topLeft : s.right.topLeft,
                },
                left: {
                  ...s.left,
                  topRight: prime ? s.back.topRight : s.front.topRight,
                  topCenter: prime ? s.back.topCenter : s.front.topCenter,
                  topLeft: prime ? s.back.topLeft : s.front.topLeft,
                },
                back: {
                  ...s.back,
                  topLeft: prime ? s.right.topLeft : s.left.topLeft,
                  topCenter: prime ? s.right.topCenter : s.left.topCenter,
                  topRight: prime ? s.right.topRight : s.left.topRight,
                },
                right: {
                  ...s.right,
                  topLeft: prime ? s.front.topLeft : s.back.topLeft,
                  topCenter: prime ? s.front.topCenter : s.back.topCenter,
                  topRight: prime ? s.front.topRight : s.back.topRight,
                },
                top: {
                  topLeft: prime ? s.top.topRight : s.top.bottomLeft,
                  topCenter: prime ? s.top.centerRight : s.top.centerLeft,
                  topRight: prime ? s.top.bottomRight : s.top.topLeft,
                  centerLeft: prime ? s.top.topCenter : s.top.bottomCenter,
                  centerCenter: s.top.centerCenter,
                  centerRight: prime ? s.top.bottomCenter : s.top.topCenter,
                  bottomLeft: prime ? s.top.topLeft : s.top.bottomRight,
                  bottomCenter: prime ? s.top.centerLeft : s.top.centerRight,
                  bottomRight: prime ? s.top.bottomLeft : s.top.topRight,
                },
              }
            : layer === "D"
              ? {
                  ...s,
                  front: {
                    ...s.front,
                    bottomLeft: prime ? s.right.bottomLeft : s.left.bottomLeft,
                    bottomCenter: prime
                      ? s.right.bottomCenter
                      : s.left.bottomCenter,
                    bottomRight: prime
                      ? s.right.bottomRight
                      : s.left.bottomRight,
                  },
                  left: {
                    ...s.left,
                    bottomLeft: prime ? s.front.bottomLeft : s.back.bottomLeft,
                    bottomCenter: prime
                      ? s.front.bottomCenter
                      : s.back.bottomCenter,
                    bottomRight: prime
                      ? s.front.bottomRight
                      : s.back.bottomRight,
                  },
                  back: {
                    ...s.back,
                    bottomLeft: prime ? s.left.bottomLeft : s.right.bottomLeft,
                    bottomCenter: prime
                      ? s.left.bottomCenter
                      : s.right.bottomCenter,
                    bottomRight: prime
                      ? s.left.bottomRight
                      : s.right.bottomRight,
                  },
                  right: {
                    ...s.right,
                    bottomLeft: prime ? s.back.bottomLeft : s.front.bottomLeft,
                    bottomCenter: prime
                      ? s.back.bottomCenter
                      : s.front.bottomCenter,
                    bottomRight: prime
                      ? s.back.bottomRight
                      : s.front.bottomRight,
                  },
                  bottom: {
                    topLeft: prime ? s.bottom.topRight : s.bottom.bottomLeft,
                    topCenter: prime
                      ? s.bottom.centerRight
                      : s.bottom.centerLeft,
                    topRight: prime ? s.bottom.bottomRight : s.bottom.topLeft,
                    centerLeft: prime
                      ? s.bottom.topCenter
                      : s.bottom.bottomCenter,
                    centerCenter: s.bottom.centerCenter,
                    centerRight: prime
                      ? s.bottom.bottomCenter
                      : s.bottom.topCenter,
                    bottomLeft: prime ? s.bottom.topLeft : s.bottom.bottomRight,
                    bottomCenter: prime
                      ? s.bottom.centerLeft
                      : s.bottom.centerRight,
                    bottomRight: prime
                      ? s.bottom.bottomLeft
                      : s.bottom.topRight,
                  },
                }
              : layer === "E"
                ? {
                    ...s,
                    front: {
                      ...s.front,
                      centerLeft: prime
                        ? s.right.centerLeft
                        : s.left.centerLeft,
                      centerCenter: prime
                        ? s.right.centerCenter
                        : s.left.centerCenter,
                      centerRight: prime
                        ? s.right.centerRight
                        : s.left.centerRight,
                    },
                    left: {
                      ...s.left,
                      centerLeft: prime
                        ? s.front.centerLeft
                        : s.back.centerLeft,
                      centerCenter: prime
                        ? s.front.centerCenter
                        : s.back.centerCenter,
                      centerRight: prime
                        ? s.front.centerRight
                        : s.back.centerRight,
                    },
                    back: {
                      ...s.back,
                      centerLeft: prime
                        ? s.left.centerLeft
                        : s.right.centerLeft,
                      centerCenter: prime
                        ? s.left.centerCenter
                        : s.right.centerCenter,
                      centerRight: prime
                        ? s.left.centerRight
                        : s.right.centerRight,
                    },
                    right: {
                      ...s.right,
                      centerLeft: prime
                        ? s.back.centerLeft
                        : s.front.centerLeft,
                      centerCenter: prime
                        ? s.back.centerCenter
                        : s.front.centerCenter,
                      centerRight: prime
                        ? s.back.centerRight
                        : s.front.centerRight,
                    },
                  }
                : s;
  };

  const [pendingMoves, setPendingMoves] = useState<
    {
      layer: HorizontalLayer | VerticalLayer;
      direction: "clockwise" | "counterclockwise";
      duration?: number;
    }[]
  >([]);
  // It solves itself first; its controls show after
  const [isSolving, setIsSolving] = useState(true);
  const hasStartedSolving = useRef(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      hasStartedSolving.current = true;
      setPendingMoves(
        SOLVE.map((move) => ({ ...move, duration: AUTOMATIC_MOVE_DURATION })),
      );
    }, SOLVE_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, []);

  const [performedMoves, setPerformedMoves] = useState<
    {
      layer: HorizontalLayer | VerticalLayer;
      direction: "clockwise" | "counterclockwise";
    }[]
  >([]);

  useEffect(() => {
    if (pendingMoves.length && !isTurning) {
      const [{ layer, direction, duration }, ...rest] = pendingMoves;
      turn(layer, direction, duration);
      setPendingMoves(rest);
      setPerformedMoves((moves) => [{ layer, direction }, ...moves]);
    }
  }, [pendingMoves, isTurning]);

  const queueMove = (
    layer: HorizontalLayer | VerticalLayer,
    direction: "clockwise" | "counterclockwise",
    duration?: number,
  ) => {
    onPlay?.();
    setPendingMoves((moves) => [...moves, { layer, direction, duration }]);
  };

  const reset = () => {
    onPlay?.();
    setPendingMoves(
      performedMoves.map((move) => ({
        layer: move.layer,
        direction:
          move.direction === "clockwise" ? "counterclockwise" : "clockwise",
        duration: AUTOMATIC_MOVE_DURATION,
      })),
    );
  };

  useEffect(() => {
    if (pendingMoves.length === 0 && !isTurning) {
      if (hasStartedSolving.current && isSolving) {
        setIsSolving(false);
        onSolved?.();
      }
      if (isSolved(cubeState)) {
        setPerformedMoves([]);
      }
    }
  }, [pendingMoves, isTurning]);

  const swipeableBoxRef = useRef<HTMLDivElement>(null);
  const { ref: swipeableRef, ...swipeHandlers } = useSwipeable({
    onSwiped: ({ dir, initial }) => {
      const box = swipeableBoxRef.current;
      if (box) {
        const boxRect = box.getBoundingClientRect();
        const xLayer = Math.floor(
          ((initial[0] - boxRect.left) / boxRect.width) * 3,
        );
        const yLayer = Math.floor(
          ((initial[1] - boxRect.top) / boxRect.height) * 3,
        );
        const layerIndex = ["Up", "Down"].includes(dir) ? xLayer : yLayer;
        // Record of direction, layer that returns the appropriate move
        const MOVES = {
          Up: [
            { layer: "L", direction: "counterclockwise" },
            { layer: "M", direction: "counterclockwise" },
            { layer: "R", direction: "clockwise" },
          ],
          Down: [
            { layer: "L", direction: "clockwise" },
            { layer: "M", direction: "clockwise" },
            { layer: "R", direction: "counterclockwise" },
          ],
          Left: [
            { layer: "U", direction: "clockwise" },
            { layer: "E", direction: "counterclockwise" },
            { layer: "D", direction: "counterclockwise" },
          ],
          Right: [
            { layer: "U", direction: "counterclockwise" },
            { layer: "E", direction: "clockwise" },
            { layer: "D", direction: "clockwise" },
          ],
        } as const;
        const { layer, direction } = MOVES[dir][layerIndex];
        queueMove(layer, direction);
      }
    },
    preventScrollOnSwipe: true,
    trackMouse: true,
  });
  const combinedSwipeableRef = useMergeRefs([swipeableRef, swipeableBoxRef]);

  return (
    <div className="relative w-full h-full">
      {/*
       * The old cube's whole view box, whose turns are tuned to it, grown
       * past the box so its face, drawn from 20 to 80, fills it
       */}
      <svg
        stroke="currentColor"
        viewBox="0 0 100 100"
        className="absolute -inset-1/3 w-[166.667%] h-[166.667%] pointer-events-none text-neutral-900 dark:text-neutral-100"
        strokeWidth="0.3"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden
      >
        <defs>
          <pattern
            id="rubik-photo"
            patternUnits="userSpaceOnUse"
            width="100"
            height="100"
          >
            <image href="/javi.webp" x="20" y="20" width="60" height="60" />
          </pattern>
          {/* The face, a hair wider for the tiles' outlines */}
          <clipPath id="rubik-face">
            <rect x="19.5" y="19.5" width="61" height="61" />
          </clipPath>
        </defs>
        <g clipPath="url(#rubik-face)">
          {(
            [
              "topLeft",
              "topCenter",
              "topRight",
              "centerLeft",
              "centerCenter",
              "centerRight",
              "bottomLeft",
              "bottomCenter",
              "bottomRight",
            ] as const
          ).map((tile) => (
            <path
              key={tile}
              ref={(path) => {
                tileRefs.current[tile] = path;
              }}
              d={tilePath(tile)}
              className={FACE_CLASSNAME[cubeState.front[tile]]}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            />
          ))}
          {[0, 1, 2].map((index) => (
            <path
              key={index}
              ref={(path) => {
                incomingRefs.current[index] = path;
              }}
              d=""
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            />
          ))}
        </g>
      </svg>
      {/* Swiping on the face turns the row or column swiped */}
      <div
        hidden={isSolving}
        className="absolute inset-0 touch-none"
        ref={combinedSwipeableRef}
        {...swipeHandlers}
      />
      {!isSolving &&
        MOVE_BUTTONS.map(({ layer, direction, side, offset }) => (
          <button
            key={`${layer}${direction}`}
            type="button"
            aria-label={`Turn ${layer}${direction === "counterclockwise" ? "'" : ""}`}
            onClick={() => queueMove(layer, direction)}
            className={buttonClassName}
            style={buttonPosition(side, offset)}
          >
            <Chevron rotation={CHEVRON_ROTATION[side]} />
          </button>
        ))}
      {!isSolving && performedMoves.length > 0 && (
        <button
          type="button"
          aria-label="Undo all moves"
          onClick={reset}
          disabled={pendingMoves.length > 0}
          className={buttonClassName}
          style={{
            left: `calc(100% - ${BUTTON_OUTSET}px)`,
            top: BUTTON_OUTSET,
          }}
        >
          <UndoIcon />
        </button>
      )}
    </div>
  );
};
