import classNames from "classnames";
import { animate, useMotionValue } from "framer-motion";
import {
  FC,
  KeyboardEvent,
  ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { shortDates, spans } from "./dates";
import { roles } from "./roles";

/**
 * The space theme's take on the work timeline: a flight path across the
 * screen, in from the left, winding through a planet for each role in the
 * order I worked there, past one more stop still unknown, and out on the
 * right. The picked role's planet dips down onto the card with its details,
 * bigger, and the path bends down with it; picking another sends the dip
 * along the path to it, the rocket riding just ahead. Same tabs as the
 * timeline, which the space theme hides in favor of this (and the other
 * themes hide this).
 */

/** Role indexes, oldest first: the order along the path */
const flight = roles
  .map((_, index) => index)
  .sort((a, b) => spans[a].start - spans[b].start);

/** Stops along the path: the roles, then the next one */
const STOPS = flight.length + 1;
const NEXT_STOP = flight.length;

const months = (index: number) => spans[index].end - spans[index].start;
const longest = Math.max(...flight.map(months));
/** Bigger for longer roles, but never tiny */
const sizeOf = (stop: number) =>
  stop === NEXT_STOP
    ? 0.8
    : 0.7 + 0.3 * Math.sqrt(months(flight[stop]) / longest);

/** How much bigger the picked planet is */
const PICKED_SCALE = 2.1;

type Look = {
  light: string;
  mid: string;
  dark: string;
  seed: number;
  bands?: boolean;
  rings?: boolean;
  craters?: boolean;
  /** Soft, pale cloud belts, for an ocean or ice world */
  clouds?: boolean;
  moon?: boolean;
  /** A second brand color, for a storm or a belt of cloud */
  accent?: string;
};

/**
 * Each company's planet, in a hint of its brand's colors (from its own
 * site): AirOps' deep green, WyeWorks' orange, AbbVie's navy, Prisma's
 * violet and coral, Emeritus' green, RetroAlly's periwinkle and amber,
 * ClearSession's slate and orange, TheRealReal's black and ivory.
 */
const looks: Record<string, Look> = {
  WyeWorks: {
    light: "#ffc9a8",
    mid: "#f36731",
    dark: "#5a1a10",
    seed: 3,
    bands: true,
    rings: true,
  },
  TheRealReal: {
    light: "#f4efe6",
    mid: "#6b6762",
    dark: "#151413",
    seed: 5,
    bands: true,
    accent: "#e8dcc4",
  },
  RetroAlly: {
    light: "#d6dcf5",
    mid: "#7485c2",
    dark: "#232a55",
    seed: 7,
    clouds: true,
    accent: "#ffaf20",
  },
  Emeritus: {
    light: "#b6f0d2",
    mid: "#00a35f",
    dark: "#003d24",
    seed: 11,
    craters: true,
    moon: true,
  },
  Prisma: {
    light: "#e3dbff",
    mid: "#693efe",
    dark: "#22106b",
    seed: 13,
    bands: true,
    rings: true,
    accent: "#fc5e48",
  },
  ClearSession: {
    light: "#c9d6e4",
    mid: "#557593",
    dark: "#1d2c3b",
    seed: 17,
    craters: true,
    accent: "#ec731d",
  },
  AbbVie: {
    light: "#b9c6e6",
    mid: "#2a4585",
    dark: "#071d49",
    seed: 19,
    clouds: true,
  },
  AirOps: {
    light: "#a8e6bd",
    mid: "#0a914f",
    dark: "#00331a",
    seed: 23,
    bands: true,
    rings: true,
    moon: true,
  },
};

/** For a company without a look of its own */
const fallbackLook: Look = {
  light: "#eadcff",
  mid: "#8b6cd1",
  dark: "#2d1a5c",
  seed: 29,
  bands: true,
};

/** A small seeded random, so each planet is always drawn the same */
const makeRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * Two decimals: enough for a drawing, and the same on the server and in
 * the browser, whose trigonometry can differ in the last digit
 */
const round = (value: number) => Math.round(value * 100) / 100;

/** The planet's body is r 40 in a box of 150, leaving room for rings */
const BOX = 150;
const BODY = 40;

/** A circle as a path, to cut shapes with (even-odd) */
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

/** Everything outside a circle, to shade a planet's night side with */
const outside = (cx: number, cy: number, r: number) =>
  `M-100 -100H100V100H-100Z${circle(cx, cy, r)}`;

/**
 * A planet in the same style as the scene behind it: lit from above and to
 * the left, where the scene's sun is, with a thin bright edge on that side
 * and its night side coming on smoothly, the deepest of it one clean
 * crescent. Bands of cloud, craters or belts, rings and a moon, by its look.
 */
const Planet: FC<{ look: Look; id: string }> = ({ look, id }) => {
  const random = makeRandom(look.seed);
  const bands = Array.from({ length: 9 }, (_, index) => ({
    y: round(-BODY + (BODY * 2 * (index + random())) / 9),
    height: round(1 + random() ** 2 * 7),
    light: random() < 0.35,
    opacity: round(0.12 + random() * 0.3),
  }));
  const craters = Array.from({ length: 7 }, () => {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * 0.85;
    return {
      x: round(Math.cos(angle) * distance * BODY),
      y: round(Math.sin(angle) * distance * BODY),
      r: round(2 + random() ** 2 * 6),
      squash: round(Math.sqrt(1 - distance ** 2)),
      angle: round((angle * 180) / Math.PI),
    };
  });
  const ring = (half: "back" | "front") => (
    <g
      clipPath={`url(#${id}-${half})`}
      fill="none"
      transform="rotate(-14)"
      opacity={half === "back" ? 0.6 : 1}
    >
      <ellipse
        rx="70"
        ry="14"
        stroke={look.light}
        strokeWidth="5"
        opacity="0.8"
      />
      <ellipse
        rx="63"
        ry="12.6"
        stroke={look.mid}
        strokeWidth="3"
        opacity="0.7"
      />
      <ellipse
        rx="57"
        ry="11.4"
        stroke={look.light}
        strokeWidth="1.5"
        opacity="0.5"
      />
    </g>
  );
  return (
    <svg
      viewBox={`${-BOX / 2} ${-BOX / 2} ${BOX} ${BOX}`}
      className="orbit-planet absolute overflow-visible"
    >
      <defs>
        <radialGradient
          id={`${id}-night`}
          gradientUnits="userSpaceOnUse"
          cx={-BODY * 0.5}
          cy={-BODY * 0.34}
          r={BODY * 1.62}
        >
          <stop offset="0.42" stopColor={look.dark} stopOpacity="0" />
          <stop offset="0.62" stopColor={look.dark} stopOpacity="0.4" />
          <stop offset="0.8" stopColor={look.dark} stopOpacity="0.78" />
          <stop offset="1" stopColor={look.dark} stopOpacity="0.92" />
        </radialGradient>
        <clipPath id={`${id}-moon`}>
          <circle r="6" />
        </clipPath>
        <clipPath id={`${id}-clip`}>
          <circle r={BODY} />
        </clipPath>
        <clipPath id={`${id}-back`}>
          <rect x={-BOX} y={-BOX} width={BOX * 2} height={BOX} />
        </clipPath>
        <clipPath id={`${id}-front`}>
          <rect x={-BOX} y="0" width={BOX * 2} height={BOX} />
        </clipPath>
      </defs>
      {look.rings && ring("back")}
      <circle r={BODY} fill={look.mid} />
      <g clipPath={`url(#${id}-clip)`}>
        {(look.bands || look.clouds) && (
          <g transform="rotate(-14)">
            {bands.map(({ y, height, light, opacity }, index) => (
              <ellipse
                key={index}
                cx={(index % 3) * 4 - 4}
                cy={y}
                rx="62"
                ry={height}
                fill={look.clouds || light ? look.light : look.dark}
                opacity={look.clouds ? opacity * 1.3 : opacity}
              />
            ))}
            {look.bands && (
              <ellipse
                cx="12"
                cy="14"
                rx="7"
                ry="3"
                fill={look.accent ?? look.light}
                opacity={look.accent ? 0.85 : 0.55}
              />
            )}
            {look.clouds && look.accent && (
              <ellipse
                cy="8"
                rx="62"
                ry="2.5"
                fill={look.accent}
                opacity="0.55"
              />
            )}
          </g>
        )}
        {look.craters &&
          craters.map(({ x, y, r, squash, angle }, index) => (
            <g key={index} transform={`translate(${x} ${y}) rotate(${angle})`}>
              <ellipse rx={r * squash} ry={r} fill={look.dark} opacity="0.3" />
              <ellipse
                cx={r * squash * 0.2}
                rx={r * squash * 0.7}
                ry={r * 0.78}
                fill={look.light}
                opacity="0.18"
              />
            </g>
          ))}
        {look.craters && look.accent && (
          <ellipse
            cx="-10"
            cy="16"
            rx="16"
            ry="9"
            transform="rotate(-20)"
            fill={look.accent}
            opacity="0.35"
          />
        )}
        {/* A thin, crisp edge toward the sun */}
        <path
          d={`${circle(0, 0, BODY)}${circle(1.6, 1.2, BODY)}`}
          fillRule="evenodd"
          fill={look.light}
          opacity="0.8"
        />
        <circle r={BODY} fill={`url(#${id}-night)`} />
        <path
          d={outside(-BODY * 0.34, -BODY * 0.23, BODY)}
          fillRule="evenodd"
          fill={look.dark}
          opacity="0.35"
        />
      </g>
      {look.rings && ring("front")}
      {look.moon && (
        <g transform="translate(54 -34)">
          <circle r="6" fill={look.light} />
          <path
            d={outside(-2, -1.5, 6.3)}
            clipPath={`url(#${id}-moon)`}
            fillRule="evenodd"
            fill={look.dark}
            opacity="0.7"
          />
        </g>
      )}
    </svg>
  );
};

/** A sleek little ship, nose to the right */
const Rocket: FC = () => (
  <svg viewBox="-40 -14 80 28" className="w-full h-full overflow-visible">
    <defs>
      <linearGradient id="orbit-hull" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.5" stopColor="#d9d3e6" />
        <stop offset="1" stopColor="#6d6283" />
      </linearGradient>
      <linearGradient id="orbit-flame" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor="#fff6d8" />
        <stop offset="0.4" stopColor="#ffab5c" />
        <stop offset="1" stopColor="#ff5c5c" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path
      className="orbit-flame"
      d="M-22 -3.2L-40 0-22 3.2Z"
      fill="url(#orbit-flame)"
    />
    <path
      d="M-16 -5L-26 -12H-20L-8 -5ZM-16 5L-26 12H-20L-8 5Z"
      fill="#3a2a52"
    />
    <path
      d="M-24 -5H8C18 -5 26 -2.5 32 0 26 2.5 18 5 8 5H-24Z"
      fill="url(#orbit-hull)"
    />
    <path
      d="M-24 -1H30"
      stroke="#3a2a52"
      strokeOpacity="0.25"
      strokeWidth="0.8"
    />
    <path d="M10 -3.2C15 -3 19 -1.6 22 0 19 1.6 15 3 10 3.2Z" fill="#2a1f45" />
  </svg>
);

type Point = [number, number];

type Layout = {
  /**
   * On a phone, the path runs down the screen instead, with the labels
   * beside the planets; the picked one grows where it is (its details open
   * in a sheet, see WorkExperience)
   */
  vertical: boolean;
  /** Vertical, which side of its planet each label is on: -1 left, 1 right */
  labelSide: number[];
  /** The width of the track: the container's, or more where it scrolls */
  width: number;
  /** Whether the track is wider than the room, and scrolls */
  scrolls: boolean;
  /** A planet's body, in px, at size 1 */
  planet: number;
  /** The stops' places, unpicked */
  stops: Point[];
  /** Where the picked planet sits: down on the card's edge */
  dropY: number;
  /** How far the others move aside for the picked one */
  spread: number;
  /** Where the path comes in and goes out: the edges of the screen */
  entry: Point;
  exit: Point;
  /** Each stop's label goes above it, or below: away from its neighbors */
  labelAbove: boolean[];
  /** And leans left (-1) or right (1) of it, off the path leaving that side */
  labelLean: number[];
  /** How far the track reaches out past the card on the left */
  offset: number;
  /** The card's span, which the picked planet comes down onto */
  cardLeft: number;
  cardRight: number;
  height: number;
  /** How far the picked planet and its label reach onto the card below */
  overlap: number;
};

const MIN_TRACK = 680;

/**
 * The route through the stops, as a share of the track: how far apart each
 * is from the one before (irregular), and how high each sits, 0 the top of
 * its range and 1 the bottom. It meanders, climbing and falling by turns of
 * different lengths, rather than zigzagging.
 */
const ROUTE_GAPS = [1, 1.3, 0.9, 1.25, 1.2, 0.85, 1.35, 1.1];
const ROUTE_HEIGHTS = [0.62, 0.3, 0.04, 0.42, 0.9, 0.6, 0.16, 0.48, 0.06];

/** Below Tailwind's md breakpoint, as the sheet in WorkExperience */
const VERTICAL_BELOW = 768;
/** How much bigger the picked planet is, on the vertical path */
const VERTICAL_PICKED_SCALE = 1.35;

/**
 * Down the screen: the stops at irregular steps, swinging left and right
 * of the middle (the same meander, turned), each label on its roomier side
 */
const verticalLayoutFor = (room: number): Layout => {
  const planet = 46;
  const top = planet;
  const step = planet * 1.75;
  let y = top;
  const stops = Array.from({ length: STOPS }, (_, stop): Point => {
    if (stop > 0) y += step * ROUTE_GAPS[(stop - 1) % ROUTE_GAPS.length];
    const swing = ROUTE_HEIGHTS[stop % ROUTE_HEIGHTS.length];
    return [room * (0.26 + 0.48 * swing), y];
  });
  const height = y + planet + 16;
  return {
    vertical: true,
    labelSide: stops.map(([x]) => (x < room / 2 ? 1 : -1)),
    width: room,
    scrolls: false,
    planet,
    stops,
    dropY: 0,
    spread: 0,
    entry: [stops[0][0] + room * 0.12, -24],
    exit: [stops[STOPS - 1][0] - room * 0.1, height + 24],
    labelAbove: stops.map(() => false),
    labelLean: stops.map(() => 0),
    offset: 0,
    cardLeft: -Infinity,
    cardRight: Infinity,
    height,
    overlap: 0,
  };
};

const layoutFor = (room: number, left: number, viewport: number): Layout => {
  if (viewport < VERTICAL_BELOW) return verticalLayoutFor(room);
  // Wider than the card, where the screen has room; scrolling where it hasn't
  const scrolls = room < MIN_TRACK;
  const width = scrolls
    ? MIN_TRACK
    : Math.max(room, Math.min(viewport - 64, 1180));
  const offset = scrolls ? 0 : (width - room) / 2;
  const planet = Math.min(58, Math.max(42, width * 0.062));
  const spread = planet * 0.6;
  const margin = planet * 0.75 + spread + 8;
  // Room above the highest stops for their labels, and the range they rise and fall in
  const top = planet * 0.6 + 46;
  const range = planet * 2.3;
  const gaps = Array.from(
    { length: STOPS - 1 },
    (_, gap) => ROUTE_GAPS[gap % ROUTE_GAPS.length],
  );
  const gapsTotal = gaps.reduce((sum, gap) => sum + gap, 0);
  let x = margin;
  const stops = Array.from({ length: STOPS }, (_, stop): Point => {
    if (stop > 0) x += (gaps[stop - 1] / gapsTotal) * (width - margin * 2);
    return [x, top + ROUTE_HEIGHTS[stop % ROUTE_HEIGHTS.length] * range];
  });
  // Labels away from where the path comes from and goes to
  const labelAbove = stops.map(([, y], stop) => {
    const neighbors = [stops[stop - 1], stops[stop + 1]].filter(Boolean);
    const around =
      neighbors.reduce((sum, [, ny]) => sum + ny, 0) / neighbors.length;
    return around > y;
  });
  // Where the path leaves on the label's side, the label leans the other way
  const labelLean = stops.map(([, y], stop) => {
    const sideways = [stops[stop - 1], stops[stop + 1]]
      .map((neighbor, which): number =>
        neighbor && (labelAbove[stop] ? neighbor[1] < y : neighbor[1] > y)
          ? which
            ? 1
            : -1
          : 0,
      )
      .reduce((sum, side) => sum + side, 0);
    return -sideways;
  });
  const height = top + range + planet * 0.5 + 52;
  const dropY = height + 4;
  // Where the track doesn't scroll, the path runs from screen edge to edge
  const edge = scrolls ? 0 : left - offset;
  const far = scrolls ? width : viewport - (left - offset);
  return {
    vertical: false,
    labelSide: stops.map(() => 0),
    width,
    scrolls,
    planet,
    stops,
    dropY,
    spread,
    entry: [-edge - 30, top + range * 0.8],
    exit: [far + 30, top - planet * 0.3],
    labelAbove,
    labelLean,
    offset,
    // Where the track scrolls, the picked planet comes straight down: the
    // scroll brings it over the card
    cardLeft: scrolls ? -Infinity : offset + planet * 1.3,
    cardRight: scrolls ? Infinity : offset + room - planet * 1.3,
    height,
    overlap: dropY - height + (planet * PICKED_SCALE) / 2 + 58,
  };
};

/** Eased in and out */
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/**
 * The two control points of a centripetal Catmull-Rom segment from p1 to
 * p2, as a cubic Bézier's
 */
const centripetal = (p0: Point, p1: Point, p2: Point, p3: Point) => {
  const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1;
  const d3 = Math.hypot(p3[0] - p2[0], p3[1] - p2[1]);
  const control = (
    near: Point,
    far: Point,
    back: Point,
    dNear: number,
  ): Point => {
    // At an end, a third of the way along
    if (!dNear)
      return [
        near[0] + (far[0] - near[0]) / 3,
        near[1] + (far[1] - near[1]) / 3,
      ];
    const a = Math.sqrt(dNear);
    const b = Math.sqrt(d2);
    const weight = 2 * dNear + 3 * a * b + d2;
    const scale = 3 * a * (a + b);
    return [
      (dNear * far[0] - d2 * back[0] + weight * near[0]) / scale,
      (dNear * far[1] - d2 * back[1] + weight * near[1]) / scale,
    ];
  };
  return [control(p1, p2, p0, d1), control(p2, p1, p3, d3)];
};

/**
 * Everything along the path, for a flight from one stop to another `t` of
 * the way (or resting at one, where they're the same): each stop's place
 * and size, the path through them all, and the rocket's place along it.
 * The planet left rises back up in the first half, the one picked dips in
 * the second; no other planet changes, however far the flight.
 */
const arrange = (layout: Layout, from: number, to: number, t: number) => {
  const dips = layout.stops.map((_, stop) => {
    if (stop === NEXT_STOP) return 0;
    if (from === to) return stop === to ? 1 : 0;
    if (stop === from) return 1 - ease(clamp01(t * 2));
    if (stop === to) return ease(clamp01(t * 2 - 1));
    return 0;
  });
  const places = layout.stops.map(([x, y], stop) => {
    // Moved aside for the dipped planets, a little, either side
    const aside = dips.reduce(
      (sum, dip, other) => sum + dip * Math.max(-1, Math.min(1, stop - other)),
      0,
    );
    const dip = dips[stop];
    // Down the screen, the picked planet grows where it is
    if (layout.vertical)
      return { x, y, scale: 1 + (VERTICAL_PICKED_SCALE - 1) * dip, dip };
    return {
      // The picked planet comes down onto the card, wherever it was
      x:
        x +
        layout.spread * aside +
        (Math.min(layout.cardRight, Math.max(layout.cardLeft, x)) - x) * dip,
      y: y + (layout.dropY - y) * dip,
      scale: 1 + (PICKED_SCALE - 1) * dip,
      dip,
    };
  });

  // The path's points: in from the screen's edge, through the stops, and out
  const points: Point[] = [
    layout.entry,
    ...places.map(({ x, y }): Point => [x, y]),
    layout.exit,
  ];
  const stopIndexes = places.map((_, stop) => stop + 1);

  // Through every point in natural curves (centripetal Catmull-Rom, which
  // never overshoots into loops or cusps, as cubic Béziers), measuring as we go
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  const samples: { x: number; y: number; length: number }[] = [
    { x: points[0][0], y: points[0][1], length: 0 },
  ];
  const lengths = [0];
  for (let index = 0; index < points.length - 1; index++) {
    const p0 = points[Math.max(0, index - 1)];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[Math.min(points.length - 1, index + 2)];
    const [c1, c2] = centripetal(p0, p1, p2, p3);
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    for (let step = 1; step <= 16; step++) {
      const s = step / 16;
      const u = 1 - s;
      const x =
        u ** 3 * p1[0] +
        3 * u * u * s * c1[0] +
        3 * u * s * s * c2[0] +
        s ** 3 * p2[0];
      const y =
        u ** 3 * p1[1] +
        3 * u * u * s * c1[1] +
        3 * u * s * s * c2[1] +
        s ** 3 * p2[1];
      const previous = samples[samples.length - 1];
      samples.push({
        x,
        y,
        length: previous.length + Math.hypot(x - previous.x, y - previous.y),
      });
    }
    lengths.push(samples[samples.length - 1].length);
  }

  /** A place along the path, and which way it heads there */
  const at = (length: number) => {
    let index = samples.findIndex((sample) => sample.length >= length);
    if (index < 1) index = index === 0 ? 1 : samples.length - 1;
    const a = samples[index - 1];
    const b = samples[index];
    const share = (length - a.length) / (b.length - a.length || 1);
    return {
      x: a.x + (b.x - a.x) * share,
      y: a.y + (b.y - a.y) * share,
      dx: b.x - a.x,
      dy: b.y - a.y,
    };
  };

  const fromLength = lengths[stopIndexes[from]];
  const toLength = lengths[stopIndexes[to]];
  return {
    places,
    d,
    total: samples[samples.length - 1].length,
    rocketAt: fromLength + (toLength - fromLength) * ease(t),
    at,
  };
};

/** How fast the rocket circles a planet it's at, in radians a second */
const ORBIT_SPEED = 0.8;
/** The tilt of its orbit, the same as the planets' rings */
const ORBIT_TILT = (-14 * Math.PI) / 180;

type Props = {
  selectedIndex: number;
  onSelect: (index: number) => void;
  /** A planet tapped or clicked, rather than reached with the arrow keys */
  onPick: (index: number) => void;
  /** For the tabs' ids */
  idPrefix: string;
  /** The selected role's details, which the tabs control */
  panelId: string;
};

export const RocketJourney: FC<Props> = ({
  selectedIndex,
  onSelect,
  onPick,
  idPrefix,
  panelId,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const stopRefs = useRef<(HTMLElement | null)[]>([]);
  const rocketRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const casingRef = useRef<SVGPathElement>(null);
  const flownRef = useRef<SVGPathElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [layout, setLayout] = useState(() => layoutFor(760, 0, 1024));
  /** The flight under way: from one stop to another, `progress` of the way */
  const flightRef = useRef({
    from: flight.indexOf(selectedIndex),
    to: flight.indexOf(selectedIndex),
  });
  const progress = useMotionValue(0);

  // The track's size follows the room it has, and the path the screen's edges
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const { width, left } = root.getBoundingClientRect();
      if (width > 0)
        setLayout(layoutFor(width, left, document.documentElement.clientWidth));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Everything placed for the flight so far, and the rocket circling where it's at
  useLayoutEffect(() => {
    const isReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let arranged: ReturnType<typeof arrange> | null = null;
    let arrangedFor = "";
    let angle = Math.PI / 2;
    let lastTime = performance.now();
    let frame = 0;
    let isVisible = true;

    const place = () => {
      const { from, to } = flightRef.current;
      const t = progress.get();
      const key = `${from} ${to} ${t}`;
      // The path and planets only change while flying
      if (key !== arrangedFor || !arranged) {
        arranged = arrange(layout, from, to, t);
        arrangedFor = key;
        const { places, d, total, rocketAt } = arranged;
        places.forEach(({ x, y, scale, dip }, stop) => {
          const element = stopRefs.current[stop];
          if (!element) return;
          element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          element.style.zIndex = String(10 + Math.round(dip * 10));
          element.style.setProperty("--inverse-scale", (1 / scale).toFixed(3));
        });
        trailRef.current?.setAttribute("d", d);
        casingRef.current?.setAttribute("d", d);
        const flown = flownRef.current;
        if (flown) {
          flown.setAttribute("d", d);
          flown.setAttribute("pathLength", total.toFixed(1));
          flown.style.strokeDasharray = `${rocketAt.toFixed(1)} ${(total + 10).toFixed(1)}`;
        }
      }

      // The rocket: along the path between planets, round a planet at one
      const rocket = rocketRef.current;
      if (!rocket) return;
      const { places, rocketAt, at } = arranged;
      const along = at(rocketAt);
      // Out of orbit as it leaves, back into one as it arrives
      const orbiting = from === to ? 1 : (1 - 2 * t) ** 2;
      const near = places[t < 0.5 ? from : to];
      const radius = (layout.planet * near.scale) / 2 + layout.planet * 0.22;
      const rx = radius * 1.25 * orbiting;
      const ry = radius * 0.38 * orbiting;
      const cos = Math.cos(ORBIT_TILT);
      const sin = Math.sin(ORBIT_TILT);
      const ox = rx * Math.cos(angle);
      const oy = ry * Math.sin(angle);
      const x = along.x + ox * cos - oy * sin;
      const y = along.y + ox * sin + oy * cos;
      // Heading: round the orbit, or along the path the way it's flying
      const tx = -rx * Math.sin(angle);
      const ty = ry * Math.cos(angle);
      const orbitLength = Math.hypot(tx, ty) || 1;
      const pathLength = Math.hypot(along.dx, along.dy) || 1;
      const direction = to < from ? -1 : 1;
      const hx =
        ((tx * cos - ty * sin) / orbitLength) * orbiting +
        ((along.dx * direction) / pathLength) * (1 - orbiting);
      const hy =
        ((tx * sin + ty * cos) / orbitLength) * orbiting +
        ((along.dy * direction) / pathLength) * (1 - orbiting);
      const heading = (Math.atan2(hy, hx) * 180) / Math.PI;
      // Behind the planet on the far side of its orbit, in front on the near
      const isBehind = orbiting > 0.5 && Math.sin(angle) < 0;
      const depth = orbiting > 0.5 ? 0.85 + 0.15 * Math.sin(angle) : 1;
      rocket.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${heading.toFixed(1)}deg) scale(${depth.toFixed(3)})`;
      rocket.style.zIndex = isBehind ? "5" : "30";
    };

    const tick = (now: number) => {
      if (!isReduced) angle += ((now - lastTime) / 1000) * ORBIT_SPEED;
      lastTime = now;
      place();
      frame = isVisible ? requestAnimationFrame(tick) : 0;
    };
    place();
    frame = requestAnimationFrame(tick);

    // Only while it's on screen
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible && !frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    if (rootRef.current) observer.observe(rootRef.current);

    // The card below makes room for the picked planet (see app/globals.css)
    rootRef.current?.parentElement?.style.setProperty(
      "--journey-overlap",
      `${Math.round(layout.overlap)}px`,
    );

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [layout, progress]);

  // Fly to the picked role, along the path
  useEffect(() => {
    const target = flight.indexOf(selectedIndex);
    const root = rootRef.current;

    // Where the track scrolls, bring the picked planet into view
    const scroller = scrollerRef.current;
    if (scroller && layout.scrolls) {
      scroller.scrollTo({
        left: layout.stops[target][0] - scroller.clientWidth / 2,
        behavior: "smooth",
      });
    }

    const current = flightRef.current;
    if (current.to === target && current.from === target) return;
    // From wherever it is nearer, if a flight was under way
    const start = progress.get() < 0.5 ? current.from : current.to;
    flightRef.current = { from: start, to: target };
    progress.set(0);
    if (start === target) {
      flightRef.current = { from: target, to: target };
      return;
    }
    const isReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    root?.setAttribute("data-flying", "");
    const controls = animate(progress, 1, {
      duration: isReduced
        ? 0
        : 0.7 + Math.min(Math.abs(target - start), 6) * 0.14,
      ease: "linear",
      onComplete: () => {
        flightRef.current = { from: target, to: target };
        root?.removeAttribute("data-flying");
      },
    });
    return () => controls.stop();
  }, [selectedIndex, progress, layout]);

  // Arrow keys move along the path, like any tab list
  const onKeyDown = (event: KeyboardEvent) => {
    const order = flight.indexOf(selectedIndex);
    const next = {
      ArrowRight: order + 1,
      ArrowDown: order + 1,
      ArrowLeft: order - 1,
      ArrowUp: order - 1,
      Home: 0,
      End: flight.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = flight[Math.min(Math.max(next, 0), flight.length - 1)];
    onSelect(index);
    tabRefs.current[index]?.focus();
  };

  const size = (stop: number) => layout.planet * sizeOf(stop);

  /** Labels go above the upper stops and below the lower, off the path */
  const label = (children: ReactNode, stop: number, isSelected = false) =>
    layout.vertical ? (
      <span
        className={classNames(
          "orbit-label orbit-label-side absolute top-1/2 flex flex-col whitespace-nowrap rounded-md",
          isSelected && "orbit-label-selected",
          layout.labelSide[stop] > 0
            ? "orbit-label-right left-full items-start"
            : "orbit-label-left right-full items-end",
        )}
      >
        {children}
      </span>
    ) : (
      <span
        style={{
          ["--lean" as string]: isSelected ? 0 : layout.labelLean[stop],
        }}
        className={classNames(
          "orbit-label absolute left-1/2 flex flex-col items-center whitespace-nowrap rounded-md",
          isSelected && "orbit-label-selected",
          isSelected || !layout.labelAbove[stop]
            ? "top-full"
            : "orbit-label-above bottom-full",
        )}
      >
        {children}
      </span>
    );

  const dates = (text: string) => (
    <span className="orbit-dates font-mono text-[0.625rem] leading-tight">
      {text}
    </span>
  );

  return (
    <div ref={rootRef} className="space-only orbit relative z-10">
      <div
        ref={scrollerRef}
        className={classNames(
          "orbit-scroller relative",
          layout.scrolls && "orbit-scrolls",
        )}
        style={{ ["--overlap" as string]: `${Math.round(layout.overlap)}px` }}
      >
        <div
          className="relative"
          style={{
            width: layout.width,
            height: layout.height,
            marginLeft: -layout.offset,
          }}
        >
          <svg
            aria-hidden
            className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
          >
            {/* A soft casing, so the path reads over bright and dark ground alike */}
            <path ref={casingRef} className="orbit-casing" />
            <path ref={trailRef} className="orbit-trail" />
            <path ref={flownRef} className="orbit-flown" />
          </svg>

          <div
            role="tablist"
            aria-label="Roles"
            aria-orientation={layout.vertical ? "vertical" : "horizontal"}
            onKeyDown={onKeyDown}
          >
            {flight.map((index, stop) => {
              const role = roles[index];
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={index}
                  ref={(element) => {
                    tabRefs.current[index] = element;
                    stopRefs.current[stop] = element;
                  }}
                  id={`${idPrefix}-${index}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={panelId}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => onPick(index)}
                  className="orbit-body absolute top-0 left-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100"
                  style={{ width: size(stop), height: size(stop) }}
                >
                  <Planet
                    look={looks[role.company] ?? fallbackLook}
                    id={`${idPrefix}-planet-${index}`}
                  />
                  {label(
                    <>
                      <span className="orbit-name">{role.company}</span>
                      {dates(shortDates(role.dates))}
                    </>,
                    stop,
                    isSelected,
                  )}
                </button>
              );
            })}
          </div>

          {/* The next stop, still unknown */}
          <a
            ref={(element) => {
              stopRefs.current[NEXT_STOP] = element;
            }}
            href="#contact"
            className="orbit-body orbit-next absolute top-0 left-0 rounded-full no-underline"
            style={{ width: size(NEXT_STOP), height: size(NEXT_STOP) }}
          >
            <span aria-hidden className="orbit-next-mark">
              ?
            </span>
            {label(
              <>
                <span className="orbit-name">Next stop</span>
                {dates("your team?")}
              </>,
              NEXT_STOP,
            )}
          </a>

          <div
            ref={rocketRef}
            aria-hidden
            className="orbit-rocket absolute top-0 left-0 pointer-events-none"
            style={{
              width: layout.planet * 0.8,
              height: layout.planet * 0.28,
              zIndex: 30,
            }}
          >
            <Rocket />
          </div>
        </div>
      </div>
    </div>
  );
};
