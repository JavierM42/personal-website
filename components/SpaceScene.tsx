"use client";

import {
  CSSProperties,
  FC,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

/**
 * The space theme's backdrop: a vista over an alien desert as the sun goes
 * down, behind the page. It's drawn the way a painter of flat vector art
 * would: every mountain, cone and boulder cut into planes, each a single
 * color, lit from the sun on the left or turned away from it, with cast
 * shadows, haze thickening with distance, and strata across the sand. No
 * glows or filters: shapes and color carry the depth.
 *
 * It's a stack of layers, back to front, that move at their own speed as
 * the page scrolls, the nearest the most. The layers that don't animate are
 * turned into images, one for each color scheme: an image moves for free,
 * while a big SVG can get redrawn as it moves in some browsers (Firefox).
 * Their SVG is only a source, and the CSS variables in it (see .theme-space
 * in app/globals.css) are put in as values. Light mode is the sun going
 * down, dark mode the night after it.
 */

type Point = [number, number];

const WIDTH = 1600;
const HEIGHT = 1000;
/** Where the sun is, high on the left: the planes turned toward it are lit */
const SUN: Point = [520, 250];

/** Seeded, so the server and the browser draw the same scene */
const makeRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const round = (value: number) => Math.round(value * 10) / 10;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
const between = (a: Point, b: Point, t: number): Point => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
];

const shape = (points: Point[]) =>
  points
    .map(([x, y], index) => `${index ? "L" : "M"}${round(x)} ${round(y)}`)
    .join("") + "Z";

/** A smooth curve through points (Catmull-Rom, as Béziers) */
const smooth = (points: Point[], isClosed = false) => {
  const count = points.length;
  const at = (index: number) =>
    isClosed
      ? points[(index + count) % count]
      : points[clamp(index, 0, count - 1)];
  let d = `M${round(points[0][0])} ${round(points[0][1])}`;
  for (let index = 0; index < (isClosed ? count : count - 1); index++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((offset) => at(index + offset));
    d += `C${round(p1[0] + (p2[0] - p0[0]) / 6)} ${round(p1[1] + (p2[1] - p0[1]) / 6)} ${round(p2[0] - (p3[0] - p1[0]) / 6)} ${round(p2[1] - (p3[1] - p1[1]) / 6)} ${round(p2[0])} ${round(p2[1])}`;
  }
  return isClosed ? `${d}Z` : d;
};

const circle = (cx: number, cy: number, r: number) =>
  `M${round(cx - r)} ${round(cy)}a${round(r)} ${round(r)} 0 1 0 ${round(r * 2)} 0a${round(r)} ${round(r)} 0 1 0 ${round(-r * 2)} 0Z`;

/**
 * A plane, and how it faces the sun: 0 full on, to 3 turned well away, and
 * 4 the brightest edges, where it catches the sun square
 */
type Facet = { d: string; tone: 0 | 1 | 2 | 3 | 4; opacity?: number };

/** Five tones from a CSS variable family: lit, half lit, shade, deep shade, glint */
const tones = (family: string) =>
  [1, 2, 3, 4, 5].map((tone) => `var(--space-${family}-${tone})`);

/* ---------- Rock ---------- */

const X0 = -160;
const X1 = WIDTH + 160;

/**
 * A long tapered sliver along a slope, from one point to another: a streak
 * of light down a ridge, or a gully in shadow. Angular, swelling to one
 * side, as a painter cuts them.
 */
const sliver = (
  from: Point,
  to: Point,
  width: number,
  random: () => number,
) => {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / length, dx / length];
  const t1 = 0.25 + random() * 0.2;
  const t2 = t1 + 0.2 + random() * 0.25;
  const a = between(from, to, t1);
  const b = between(from, to, t2);
  const w1 = width * (0.7 + random() * 0.3);
  const w2 = width * (0.3 + random() * 0.4);
  return shape([
    from,
    [a[0] + nx * w1, a[1] + ny * w1],
    [b[0] + nx * w2, b[1] + ny * w2],
    to,
    [b[0] - nx * w2 * 0.25, b[1] - ny * w2 * 0.25],
    [a[0] - nx * w1 * 0.2, a[1] - ny * w1 * 0.2],
  ]);
};

/** A jagged line down a face: steps side to side, now and then a tongue reaching left */
const jagged = (
  from: Point,
  to: Point,
  steps: number,
  swing: number,
  tongues: { reach: number; drop: number } | null,
  random: () => number,
) => {
  const points: Point[] = [from];
  for (let index = 1; index < steps; index++) {
    const [x, y] = between(from, to, index / steps + (random() - 0.5) * 0.06);
    const zig = (index % 2 ? -1 : 1) * swing * (0.4 + random() * 0.8);
    points.push([x + zig, y]);
    if (tongues && random() < 0.4) {
      points.push(
        [
          x - tongues.reach * (0.6 + random() * 0.6),
          y + tongues.drop * (0.6 + random() * 0.6),
        ],
        [x + swing * 0.3, y + tongues.drop * (0.4 + random() * 0.3)],
      );
    }
  }
  points.push(to);
  return points;
};

type Rock = {
  outline: string;
  /** Painted inside the outline, over its half-lit base */
  shapes: Facet[];
  shadow?: string;
  /** Big enough, up close, to show the grain of the stone */
  grain?: boolean;
};

/**
 * A mass of rock, painted as flat vector art does it: one irregular
 * silhouette (a chipped top, notched sides that bow in or out), half lit
 * all over; then its shadow side, cut off by a jagged line down from the
 * top with tongues of shade reaching into the light; deeper shade against
 * the far edge, with a little light thrown back into it; a bright strip
 * down the sunlit edge; and long slivers down the slope, of light along
 * the ridges and of shade in the gullies.
 */
const rock = ({
  x,
  base,
  width,
  height,
  seed,
  bow,
  detail = 1,
}: {
  x: number;
  base: number;
  width: number;
  height: number;
  seed: number;
  /** Sides bowing in (spires, positive) or out (massifs, negative) */
  bow: number;
  /** How much is painted on it: 0 for plain, far rock, to 1 for all of it */
  detail?: number;
}): Rock => {
  const random = makeRandom(seed);
  // Bigger rocks get more painted on them
  const richness = clamp(height / 170, 1, 2.6);
  const foot = base + 40;
  const top: Point = [x + (random() - 0.5) * width * 0.3, base - height];
  const chip = width * (0.03 + random() * 0.05);
  const summitLeft: Point = [top[0] - chip, top[1] + chip * (0.4 + random())];
  const summitRight: Point = [top[0] + chip, top[1] + chip * 0.3];
  const left = x - width / 2;
  const right = x + width / 2;

  /** A side, from the summit down: bowed, with ledges stepping out */
  const side = (from: Point, to: Point, outward: number) => {
    const points: Point[] = [];
    const count = 4 + Math.floor(random() * 3);
    for (let index = 1; index < count; index++) {
      const t = index / count;
      const [bx, by] = between(from, to, t);
      const sag =
        Math.sin(Math.PI * t) * width * 0.1 * bow * (0.6 + random() * 0.8);
      const point: Point = [bx - outward * sag, by];
      points.push(point);
      if (random() < 0.4) {
        points.push([
          point[0] + outward * width * (0.02 + random() * 0.04),
          point[1] + height * (0.02 + random() * 0.04),
        ]);
      }
    }
    return points;
  };
  const leftSide = side(summitLeft, [left, foot], -1);
  const rightSide = side(summitRight, [right, foot], 1);
  // The feet spread out into the sand, with no corners
  const outline = shape([
    [left - width * 0.15, foot],
    ...[...leftSide].reverse(),
    summitLeft,
    top,
    summitRight,
    ...rightSide,
    [right + width * 0.15, foot],
  ]);

  const shapes: Facet[] = [];
  const high = top[1] - 60;
  const far = right + width;

  // The shadow side
  const terminatorFoot: Point = [
    top[0] + width * (0.04 + random() * 0.16),
    foot,
  ];
  const terminator = jagged(
    summitRight,
    terminatorFoot,
    4 + Math.floor(random() * 3),
    width * 0.03,
    detail > 0.5 ? { reach: width * 0.12, drop: height * 0.1 } : null,
    random,
  );
  shapes.push({
    d: shape([...terminator, [far, foot], [far, high], [summitRight[0], high]]),
    tone: 2,
  });

  // Deeper shade against the far edge, from partway down
  const deepFrom = between(summitRight, terminatorFoot, 0.15 + random() * 0.2);
  deepFrom[0] += width * (0.06 + random() * 0.08);
  const deepFoot: Point = [
    lerp(terminatorFoot[0], right, 0.3 + random() * 0.3),
    foot,
  ];
  const deep = jagged(
    deepFrom,
    deepFoot,
    3 + Math.floor(random() * 2),
    width * 0.025,
    null,
    random,
  );
  shapes.push({
    d: shape([...deep, [far, foot], [far, deepFrom[1] - 20]]),
    tone: 3,
  });

  // The bright strip down the sunlit edge
  const lit = [summitLeft, ...leftSide];
  const inset = width * (0.03 + random() * 0.03);
  shapes.push({
    d: shape([
      top,
      ...lit,
      ...[...lit].reverse().map(([px, py], index, all): Point => {
        const taper = Math.sin(
          (Math.PI * (all.length - index)) / (all.length + 1),
        );
        return [px + inset * (0.4 + taper), py + inset * 0.3];
      }),
    ]),
    tone: 0,
  });

  // The crest, catching the sun square
  shapes.push({
    d: sliver(
      summitLeft,
      between(summitLeft, [left, foot], 0.25 + random() * 0.25),
      width * (0.02 + random() * 0.02),
      random,
    ),
    tone: 4,
  });

  if (detail > 0) {
    // Slivers down the lit face, along the slope
    const slope: Point = [left - top[0], foot - top[1]];
    const slopeLength = Math.hypot(...slope);
    for (
      let index = 0;
      index < Math.round((3 + 7 * detail) * richness);
      index++
    ) {
      const start = between(summitLeft, terminatorFoot, 0.08 + random() * 0.5);
      start[0] -= random() * width * 0.12;
      const length = slopeLength * (0.2 + random() * 0.35);
      const end: Point = [
        start[0] + (slope[0] / slopeLength) * length * 0.8 + width * 0.03,
        start[1] + (slope[1] / slopeLength) * length,
      ];
      shapes.push({
        d: sliver(start, end, width * (0.025 + random() * 0.03), random),
        tone: index % 2 ? 2 : 0,
      });
    }
    // Light thrown back into the shade
    for (let index = 0; index < 2; index++) {
      const start = between(deepFrom, deepFoot, 0.2 + random() * 0.4);
      start[0] += width * (0.04 + random() * 0.08);
      const end: Point = [
        start[0] + width * (0.02 + random() * 0.06),
        start[1] + height * (0.15 + random() * 0.2),
      ];
      shapes.push({ d: sliver(start, end, width * 0.02, random), tone: 2 });
    }
    // Seams across the lit face, along the rock's grain
    const grain = (random() - 0.5) * 0.35;
    for (let index = 0; index < Math.round(6 * detail * richness); index++) {
      const edgePoint =
        leftSide[Math.floor(random() * leftSide.length)] ?? summitLeft;
      const inner = between(
        summitRight,
        terminatorFoot,
        0.15 + random() * 0.75,
      );
      const from = between(edgePoint, inner, 0.1 + random() * 0.45);
      const length = width * (0.1 + random() * 0.25);
      shapes.push({
        d: sliver(
          from,
          [from[0] + length, from[1] + length * grain + height * 0.015],
          1 + random() * 2.2,
          random,
        ),
        tone: random() < 0.7 ? 3 : 4,
        opacity: round(0.35 + random() * 0.35),
      });
    }
    // Gullies down the shade, darker still
    for (let index = 0; index < Math.round(4 * detail * richness); index++) {
      const start = between(deepFrom, terminatorFoot, random() * 0.7);
      start[0] += width * random() * 0.12;
      shapes.push({
        d: sliver(
          start,
          [
            start[0] + width * (0.03 + random() * 0.08),
            start[1] + height * (0.15 + random() * 0.3),
          ],
          width * (0.012 + random() * 0.02),
          random,
        ),
        tone: 3,
      });
    }
    // Big rock shows how it was laid down: beds of harder and softer
    // stone across it, each harder bed's lip catching the sun, a line of
    // shade under it
    const beds = Math.round(14 * detail * (richness - 0.8));
    for (let index = 0; index < beds; index++) {
      const y =
        top[1] + height * (0.12 + (0.85 * (index + random() * 0.7)) / beds);
      const tilt = (random() - 0.5) * height * 0.04;
      // A stretch of each bed shows, not all of it
      const start = lerp(left - width * 0.1, right - width * 0.2, random());
      const span = width * (0.25 + random() * 0.5);
      const line: Point[] = Array.from({ length: 6 }, (_, step): Point => [
        start + (span * step) / 5,
        y +
          tilt * (step / 5 - 0.5) +
          (random() - 0.5) * height * 0.02 +
          // tapering out at both ends
          (step === 0 || step === 5 ? height * 0.004 : 0),
      ]);
      const thick = height * (0.006 + random() * 0.014);
      shapes.push({
        d: shape([
          ...line,
          ...[...line].reverse().map(([px, py]): Point => [px, py + thick]),
        ]),
        tone: 3,
        opacity: round(0.14 + random() * 0.2),
      });
      // The lip, only where the sun reaches
      const lit = line.filter(([px]) => px < top[0] + width * 0.05);
      if (lit.length > 1) {
        shapes.push({
          d: shape([
            ...lit.map(([px, py]): Point => [px, py - thick * 0.7]),
            ...[...lit].reverse(),
          ]),
          tone: 4,
          opacity: round(0.25 + random() * 0.25),
        });
      }
    }
    // Long dark streaks where water once ran down the face
    const streaks = Math.round(7 * detail * (richness - 0.8));
    for (let index = 0; index < streaks; index++) {
      const [sx, sy] = between(
        summitLeft,
        [lerp(left, top[0], 0.3), foot],
        random() * 0.6,
      );
      const startX = lerp(sx, top[0], random() * 1.4);
      shapes.push({
        d: sliver(
          [startX, sy],
          [
            startX + (random() - 0.5) * width * 0.04,
            sy + height * (0.2 + random() * 0.45),
          ],
          width * (0.008 + random() * 0.018),
          random,
        ),
        tone: 3,
        opacity: round(0.12 + random() * 0.14),
      });
    }
  }

  return { outline, shapes, grain: detail > 0.5 && richness > 1.4 };
};

/** A range: rocks side by side and overlapping, the nearer over the farther */
const range = ({
  seed,
  base,
  count,
  height,
  detail,
}: {
  seed: number;
  base: number;
  count: number;
  height: (x: number) => number;
  detail: number;
}) => {
  const random = makeRandom(seed);
  const step = (X1 - X0) / count;
  return Array.from({ length: count * 2 }, (_, index) => {
    const isFront = index % 2 === 1;
    const x = X0 + step * (index / 2 + 0.25 + (random() - 0.5) * 0.5);
    const tall =
      height(x) * (isFront ? 0.45 + random() * 0.3 : 0.7 + random() * 0.3);
    return {
      depth: (isFront ? 1 : 0) + random() * 0.5,
      rock: rock({
        x,
        base: base + (isFront ? 6 : 0),
        width: tall * (1.5 + random() * 1.1),
        height: tall,
        seed: seed * 100 + index,
        bow: -0.4 - random() * 0.5,
        detail,
      }),
    };
  })
    .sort((a, b) => a.depth - b.depth)
    .map(({ rock }) => rock);
};

const FAR_BASE = 650;
const MID_BASE = 735;

/** How far from the middle, 0 to 1 at the sides */
const edge = (x: number) => clamp(Math.abs(x - WIDTH / 2) / (WIDTH / 2), 0, 1);

/** The farthest peaks, pale in the haze, behind the far range */
const distantRocks = range({
  seed: 9,
  base: FAR_BASE - 10,
  count: 12,
  height: (x) => 70 + 60 * (1 - edge(x)),
  detail: 0,
});
const farRocks = range({
  seed: 11,
  base: FAR_BASE,
  count: 9,
  height: (x) => 100 + 70 * (1 - edge(x)),
  detail: 0.4,
});
const midRocks = range({
  seed: 23,
  base: MID_BASE,
  count: 6,
  height: (x) => 190 + 220 * edge(x) ** 1.3,
  detail: 1,
});
/** Low hills at the mountains' feet, between them and the plain */
const foothills = range({
  seed: 29,
  base: MID_BASE + 12,
  count: 11,
  height: (x) => 40 + 50 * edge(x),
  detail: 0.6,
});

/* ---------- Spires, boulders, ledges ---------- */

type Cone = { x: number; base: number; height: number; width: number };

/** A spire of wind-cut rock, its foot at base */
const spireRock = (
  x: number,
  base: number,
  height: number,
  width: number,
  seed: number,
) =>
  rock({
    x,
    base: base - 30,
    width: width * 2,
    height: Math.max(height - 30, 12),
    seed,
    bow: 0.9,
  });

/**
 * A formation of wind-cut rock, rising from the ground rather than set on
 * it: a main spire, a companion behind and a stub in front, all on an apron
 * of broken rock that runs out into the sand, with one long shadow.
 */
const formation = ({ x, base, height, width }: Cone, seed: number): Rock[] => {
  const random = makeRandom(seed);
  const side = random() < 0.5 ? -1 : 1;
  const rocks: Rock[] = [];
  if (random() < 0.85) {
    rocks.push(
      spireRock(
        x + side * width * (0.8 + random() * 0.5),
        base - 4,
        height * (0.4 + random() * 0.25),
        width * (0.55 + random() * 0.2),
        seed * 7 + 1,
      ),
    );
  }
  rocks.push(spireRock(x, base, height, width, seed * 7 + 2));
  if (random() < 0.65) {
    rocks.push(
      spireRock(
        x - side * width * (0.5 + random() * 0.3),
        base + 6,
        height * (0.2 + random() * 0.14),
        width * (0.4 + random() * 0.2),
        seed * 7 + 3,
      ),
    );
  }
  rocks.push(
    rock({
      x: x + width * (random() - 0.3) * 0.4,
      base: base - 8,
      width: width * (3 + random()),
      height: height * 0.08 + 10,
      seed: seed * 7 + 4,
      bow: -1,
      detail: 0.6,
    }),
  );
  rocks[0].shadow = shape([
    [x - width * 1.2, base + 4],
    [x + width * 1.3, base - 2],
    [x + width + height * 1.05, base + height * 0.07 + 6],
    [x + width * 0.2 + height * 0.7, base + height * 0.08 + 10],
  ]);
  return rocks;
};

/**
 * A butte: a flat-topped stack of rock, cliffs stepping down its sides,
 * banded by the layers it was laid down in, its top catching the sun.
 */
const butte = ({
  x,
  base,
  height,
  width,
  seed,
  detail = 1,
}: {
  x: number;
  base: number;
  height: number;
  width: number;
  seed: number;
  detail?: number;
}): Rock => {
  const random = makeRandom(seed);
  const foot = base + 40;
  const top = base - height;
  const half = width / 2;
  const topHalf = width * (0.26 + random() * 0.1);
  const topLeft: Point = [x - topHalf, top + random() * 4];
  const topRight: Point = [x + topHalf, top + random() * 4];
  const cliff = (from: Point, to: Point, outward: number) => {
    const points: Point[] = [];
    const steps = 3 + Math.floor(random() * 3);
    for (let index = 1; index < steps; index++) {
      const [px, py] = between(from, to, index / steps);
      points.push(
        [px + outward * random() * width * 0.015, py],
        [
          px + outward * width * (0.02 + random() * 0.03),
          py + height * (0.03 + random() * 0.04),
        ],
      );
    }
    return points;
  };
  const leftSide = cliff(topLeft, [x - half, foot], -1);
  const rightSide = cliff(topRight, [x + half, foot], 1);
  const ridge: Point[] = [1, 2, 3].map((index) => [
    lerp(topLeft[0], topRight[0], index / 4),
    top + (random() - 0.6) * 5,
  ]);
  const outline = shape([
    [x - half - width * 0.12, foot],
    ...[...leftSide].reverse(),
    topLeft,
    ...ridge,
    topRight,
    ...rightSide,
    [x + half + width * 0.12, foot],
  ]);
  const shapes: Facet[] = [];
  // Its sunlit top
  shapes.push({
    d: shape([
      topLeft,
      ...ridge,
      topRight,
      [topRight[0] - 3, topRight[1] + height * 0.07],
      [topLeft[0] + 4, topLeft[1] + height * 0.05],
    ]),
    tone: 4,
  });
  // Its shade, cut by a jagged line, and deeper against the far edge
  const terminator = jagged(
    [x + topHalf * (0.2 + random() * 0.3), top],
    [x + half * (0.3 + random() * 0.3), foot],
    5,
    width * 0.02,
    detail > 0.5 ? { reach: width * 0.08, drop: height * 0.08 } : null,
    random,
  );
  shapes.push({
    d: shape([...terminator, [x + width, foot], [x + width, top - 20]]),
    tone: 2,
  });
  shapes.push({
    d: shape([
      [x + topHalf * 0.85, top],
      [x + half * 0.75, foot],
      [x + width, foot],
      [x + width, top - 20],
    ]),
    tone: 3,
  });
  // The layers it was laid down in, across it
  const layers = 3 + Math.round(3 * detail);
  for (let index = 0; index < layers; index++) {
    const y = top + height * (0.14 + (0.8 * (index + random() * 0.5)) / layers);
    shapes.push({
      d: sliver(
        [x - half - 10, y],
        [x + half + 10, y + (random() - 0.5) * 6],
        1.5 + random() * 3,
        random,
      ),
      tone: index % 2 ? 0 : 3,
      opacity: round(0.35 + random() * 0.3),
    });
  }
  // Runnels down the lit cliff
  for (let index = 0; index < Math.round(5 * detail); index++) {
    const from: Point = [
      x - topHalf + random() * topHalf * 1.2,
      top + height * 0.08,
    ];
    shapes.push({
      d: sliver(
        from,
        [
          from[0] - width * 0.04 * random(),
          from[1] + height * (0.3 + random() * 0.5),
        ],
        2 + random() * 3,
        random,
      ),
      tone: random() < 0.6 ? 2 : 0,
      opacity: 0.7,
    });
  }
  return { outline, shapes };
};

/** A low-cut boulder, flat where it sits, with its shadow */
const boulder = (x: number, y: number, size: number, random: () => number) => {
  const points: Point[] = Array.from({ length: 7 }, (_, index) => {
    const angle = Math.PI + (index / 6) * Math.PI;
    const reach = size * (0.75 + random() * 0.4);
    return [
      x + Math.cos(angle) * reach,
      y + Math.sin(angle) * reach * (0.55 + random() * 0.35),
    ];
  });
  const middle: Point = [x - size * 0.05, y - size * 0.25];
  return {
    shadow: `M${round(x)} ${round(y + size * 0.06)}a${round(size * 1.4)} ${round(size * 0.22)} 0 1 0 ${round(size * 1.8)} 0Z`,
    facets: [
      { d: shape(points), tone: 3 },
      { d: shape([points[0], points[1], points[2], middle, [x, y]]), tone: 1 },
      { d: shape([points[2], points[3], points[4], middle]), tone: 0 },
      { d: shape([points[4], points[5], middle]), tone: 2 },
    ] as Facet[],
  };
};

/** Boulders scattered over a stretch of ground, bigger nearer */
const scatter = (
  seed: number,
  count: number,
  top: number,
  bottom: number,
  size: [number, number],
) => {
  const random = makeRandom(seed);
  return Array.from({ length: count }, () => {
    const depth = random();
    const y = lerp(top, bottom, depth ** 1.4);
    return {
      y,
      ...boulder(
        X0 + 200 + random() * (X1 - X0 - 400),
        y,
        lerp(size[0], size[1], depth) * (0.6 + random() * 0.6),
        random,
      ),
    };
  }).sort((a, b) => a.y - b.y);
};

/**
 * Strata across the sand: long thin bands of lighter and darker ground,
 * longer and thicker nearer, as if seen in perspective.
 */
const strata = (seed: number, count: number, top: number, bottom: number) => {
  const random = makeRandom(seed);
  return Array.from({ length: count }, () => {
    const depth = random();
    const y = lerp(top, bottom, depth ** 1.3);
    const near = (y - top) / (bottom - top);
    const length = (120 + random() * 380) * (0.5 + near * 1.6);
    const thickness = (1.5 + random() * 3) * (0.5 + near * 2.5);
    const x = X0 + random() * (X1 - X0);
    const dip = thickness * (random() - 0.3);
    return {
      d: `M${round(x)} ${round(y)}C${round(x + length * 0.3)} ${round(y - thickness - dip)} ${round(x + length * 0.7)} ${round(y - thickness + dip)} ${round(x + length)} ${round(y)}C${round(x + length * 0.65)} ${round(y + thickness * 0.5)} ${round(x + length * 0.35)} ${round(y + thickness * 0.4)} ${round(x)} ${round(y)}Z`,
      isLight: random() < 0.55,
      opacity: round(0.4 + random() * 0.5),
    };
  });
};

/** A line of dunes across the ground: the top edge of a stretch of sand */
const dunes = (seed: number, y: number, swell: number) => {
  const random = makeRandom(seed);
  const crests: Point[] = Array.from({ length: 9 }, (_, index) => [
    X0 + ((X1 - X0) * index) / 8,
    y - random() * swell,
  ]);
  return `${smooth(crests)}L${X1} ${HEIGHT + 20}L${X0} ${HEIGHT + 20}Z`;
};

/**
 * A shelf of rock in the foreground. Its top, in planes as uneven as the
 * rock: most in the sun, some tipped away. Its face, layer on layer of
 * rock, the harder layers standing out with a lit lip along their tops and
 * the softer ones recessed in shade, split by fractures from top to
 * bottom with one side of each catching the light, chipped here and
 * there. Pebbles along the top.
 */
const ledge = (
  seed: number,
  from: number,
  to: number,
  top: number,
  fall: number,
) => {
  const random = makeRandom(seed);
  const count = 18;
  const edgeLine: Point[] = Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    return [
      lerp(from, to, t) +
        (index && index < count - 1 ? (random() - 0.5) * 12 : 0),
      top + fall * t + (random() - 0.5) * 18,
    ];
  });
  const back = edgeLine.map(([x, y]): Point => [
    x + (random() - 0.5) * 14,
    y - 18 - random() * 18,
  ]);
  const facets: Facet[] = [];

  for (let index = 0; index < count - 1; index++) {
    const roll = random();
    facets.push({
      d: shape([
        back[index],
        back[index + 1],
        edgeLine[index + 1],
        edgeLine[index],
      ]),
      tone: roll < 0.15 ? 2 : roll < 0.55 ? 0 : roll < 0.85 ? 1 : 4,
    });
  }

  const offsets = [0, 14, 40, 58, 92, 112, 150, 176, 232, 262, 330];
  const lines = offsets.map((offset) =>
    edgeLine.map(([x, y]): Point => [
      x + (offset ? (random() - 0.5) * 8 : 0),
      y + offset + (offset ? (random() - 0.5) * 16 : 0),
    ]),
  );
  for (let layer = 0; layer < lines.length - 1; layer++) {
    facets.push({
      d: shape([...lines[layer], ...[...lines[layer + 1]].reverse()]),
      tone: layer % 2 ? 2 : 1,
    });
    if (layer % 2 === 0) {
      // The lit lip of a harder layer
      facets.push({
        d: shape([
          ...lines[layer],
          ...[...lines[layer]]
            .reverse()
            .map(([x, y]): Point => [x, y + 2.5 + random() * 2.5]),
        ]),
        tone: 1,
        opacity: 0.75,
      });
    } else {
      // The shade under a harder layer's overhang
      facets.push({
        d: shape([
          ...lines[layer],
          ...[...lines[layer]]
            .reverse()
            .map(([x, y]): Point => [x, y + 4 + random() * 4]),
        ]),
        tone: 3,
        opacity: 0.8,
      });
    }
  }
  facets.push({
    d: shape([
      ...lines[lines.length - 1],
      [to, HEIGHT + 20],
      [from, HEIGHT + 20],
    ]),
    tone: 3,
  });

  // Fractures, top to bottom
  for (let index = 0; index < 12; index++) {
    const [x, y] = edgeLine[1 + Math.floor(random() * (count - 2))];
    const depth = 90 + random() * 220;
    const end: Point = [x + (random() - 0.5) * 24, y + depth];
    facets.push(
      {
        d: sliver([x - 4, y + 4], [end[0] - 4, end[1]], 3, random),
        tone: 1,
        opacity: 0.55,
      },
      { d: sliver([x, y], end, 2.5 + random() * 3.5, random), tone: 3 },
    );
    // The column just right of the fracture faces the sun a little more
    const wide = 14 + random() * 30;
    facets.push({
      d: shape([
        [x + 2, y + 6],
        [x + 2 + wide, y + 10 + random() * 10],
        [end[0] + 2 + wide * 0.7, end[1] - random() * 40],
        [end[0] + 2, end[1]],
      ]),
      tone: 0,
      opacity: round(0.18 + random() * 0.2),
    });
  }
  // Chips off the face, catching the light
  for (let index = 0; index < 22; index++) {
    const [ex, ey] = edgeLine[Math.floor(random() * count)];
    const x = ex + (random() - 0.5) * 40;
    const y = ey + 10 + random() * 220;
    const size = 5 + random() * 14;
    facets.push({
      d: shape([
        [x, y],
        [x + size, y + size * 0.3],
        [x + size * 0.8, y + size],
        [x - size * 0.2, y + size * 0.7],
      ]),
      tone: random() < 0.6 ? 1 : 2,
      opacity: round(0.35 + random() * 0.35),
    });
  }

  const pebbles = Array.from({ length: 26 }, () => {
    const index = Math.floor(random() * (count - 1));
    const [x, y] = between(back[index], edgeLine[index], 0.3 + random() * 0.6);
    return boulder(x, y, 2 + random() * 6, random);
  });

  return {
    facets,
    face: shape([...edgeLine, [to, HEIGHT + 20], [from, HEIGHT + 20]]),
    pebbles,
  };
};

const midCones: Cone[] = [
  { x: 150, base: 792, height: 120, width: 38 },
  { x: 640, base: 784, height: 70, width: 22 },
  { x: 1080, base: 788, height: 96, width: 30 },
  { x: 1240, base: 802, height: 150, width: 46 },
];
const nearCones: Cone[] = [
  { x: 330, base: 846, height: 200, width: 62 },
  { x: 990, base: 836, height: 150, width: 46 },
  { x: 560, base: 872, height: 118, width: 40 },
  { x: 1330, base: 884, height: 320, width: 92 },
  { x: 80, base: 912, height: 350, width: 100 },
  { x: 1540, base: 936, height: 400, width: 112 },
];

const midBoulders = scatter(31, 12, 760, 815, [3, 7]);
const nearBoulders = scatter(37, 16, 830, 990, [8, 26]);
const midPebbles = scatter(33, 160, 752, 830, [0.8, 2.4]);
const nearPebbles = scatter(39, 220, 826, 1000, [1.5, 6]);

const farButtes = [
  butte({
    x: 560,
    base: FAR_BASE,
    height: 46,
    width: 150,
    seed: 201,
    detail: 0.3,
  }),
  butte({
    x: 1010,
    base: FAR_BASE,
    height: 62,
    width: 210,
    seed: 202,
    detail: 0.3,
  }),
  butte({
    x: 1420,
    base: FAR_BASE,
    height: 38,
    width: 120,
    seed: 203,
    detail: 0.3,
  }),
];
const midButtes = [
  { x: 880, base: 776, height: 96, width: 250, seed: 211 },
  { x: 360, base: 770, height: 70, width: 170, seed: 212 },
].flatMap(({ x, base, height, width, seed }) => [
  butte({ x, base, height, width, seed }),
  // Rubble at its foot, running out into the sand
  rock({
    x: x + width * 0.08,
    base: base - 6,
    width: width * 1.5,
    height: 16,
    seed: seed + 10,
    bow: -1,
    detail: 0.6,
  }),
]);

/**
 * Dunes on the plain: a long windward slope in the sun, a sharp crest, a
 * short lee in shade, and ripples across the slope. Bigger nearer.
 */
const duneField = (
  seed: number,
  count: number,
  top: number,
  bottom: number,
  scale = 1,
) => {
  const random = makeRandom(seed);
  return Array.from({ length: count }, () => {
    const depth = random();
    const y = lerp(top, bottom, depth ** 1.3);
    const near = (y - top) / (bottom - top);
    const wide = (140 + random() * 280) * (0.4 + near * 1.8) * scale;
    const high = wide * (0.05 + random() * 0.05);
    const x = X0 + random() * (X1 - X0);
    const crest = x + wide * (0.05 + random() * 0.2);
    const crestPoint: Point = [crest, y - high];
    const leeTop: Point = [crest + wide * 0.12, y - high * 0.6];
    const leeFoot: Point = [x + wide * 0.32, y - high * 0.18];
    const leeBack = smooth([
      [x + wide / 2, y],
      [crest + wide * 0.1, y - high * 0.1],
      [crest + wide * 0.015, y - high * 0.55],
      crestPoint,
    ]);
    return {
      y,
      body: `${smooth([
        [x - wide / 2, y],
        [x - wide * 0.25, y - high * 0.45],
        [crest - wide * 0.06, y - high * 0.95],
        crestPoint,
        leeTop,
        leeFoot,
        [x + wide / 2, y],
      ])}Z`,
      // Over the crest and down the lee, then back up its inner edge
      lee: `${smooth([crestPoint, leeTop, leeFoot, [x + wide / 2, y]])}${leeBack.replace(/^M[^C]*/, "")}Z`,
      ripples: [0.25, 0.5, 0.75].map((offset) =>
        smooth([
          [x - wide * 0.42 * (1 - offset * 0.5), y - high * offset * 0.3],
          [x - wide * 0.15, y - high * (0.3 + offset * 0.4)],
          [crest - wide * 0.05, y - high * (0.2 + offset * 0.72)],
        ]),
      ),
      line: round(0.6 + near * 1.4),
    };
  }).sort((a, b) => a.y - b.y);
};

/** Craters, flattened by distance */
const craters = (seed: number, count: number, top: number, bottom: number) => {
  const random = makeRandom(seed);
  return Array.from({ length: count }, () => {
    const depth = random();
    const y = lerp(top, bottom, depth ** 1.2);
    const near = (y - top) / (bottom - top);
    const rx = (10 + random() * 28) * (0.4 + near * 1.6);
    return {
      cx: round(X0 + 200 + random() * (X1 - X0 - 400)),
      cy: round(y),
      rx: round(rx),
      ry: round(rx * (0.22 + near * 0.1)),
    };
  });
};

const farStrata = strata(45, 70, FAR_BASE + 4, MID_BASE + 30);
const farDunes = duneField(47, 18, FAR_BASE + 8, MID_BASE + 20, 0.45);
const midDunes = duneField(49, 26, 758, 1000);
const nearDunes = duneField(53, 22, 830, 1000, 1.3);
const midCraters = craters(55, 5, 765, 840);
const nearCraters = craters(57, 6, 840, 990);
const midStrata = strata(41, 110, 742, 1000);
const nearStrata = strata(43, 90, 812, 1000);
const leftLedge = ledge(51, X0, 430, 872, 46);
const rightLedge = ledge(52, 1150, X1, 902, -64);
/** Big boulders on the shelves, and a small one */
const ledgeRocks = [
  rock({ x: 120, base: 836, width: 230, height: 120, seed: 61, bow: -0.7 }),
  rock({ x: 1440, base: 820, width: 260, height: 140, seed: 62, bow: -0.6 }),
];
const ledgeBoulders = [boulder(1290, 892, 22, makeRandom(63))];

/* ---------- Sky ---------- */

const skyRandom = makeRandom(97);
/** Thickest up high, thinning into the glow over the horizon */
/** Real stars' colors: blue-white, white, yellow, orange */
const STAR_TINTS = ["#cfe0ff", "#ffffff", "#fff3dc", "#ffd9b8"];
const fieldStars = Array.from({ length: 360 }, () => {
  const y = round(skyRandom() ** 1.5 * 620);
  return {
    x: round(skyRandom() * WIDTH),
    y,
    r: round(0.35 + skyRandom() ** 4 * 1.3),
    opacity: round((0.3 + skyRandom() * 0.7) * clamp(1 - y / 640, 0.05, 1)),
    tint: STAR_TINTS[Math.floor(skyRandom() * STAR_TINTS.length)],
  };
});
const twinklingStars = Array.from({ length: 40 }, () => ({
  x: round(skyRandom() * WIDTH),
  y: round(skyRandom() ** 1.6 * 420),
  r: round(1 + skyRandom() * 1.3),
  delay: round(skyRandom() * 6),
}));

/** A streak of dust high in the air: a long ribbon that swells and wavers */
const dustRibbon = (
  cx: number,
  cy: number,
  length: number,
  thickness: number,
  rise: number,
  phase: number,
) => {
  const above: Point[] = [];
  const below: Point[] = [];
  for (let index = 0; index <= 20; index++) {
    const t = index / 20;
    const x = cx + (t - 0.5) * length;
    const middle =
      cy - (t - 0.5) * rise + Math.sin(t * 7 + phase) * thickness * 0.6;
    const half =
      thickness *
      Math.sin(Math.PI * t) ** 0.8 *
      (0.65 + 0.35 * Math.sin(t * 11 + phase));
    above.push([x, middle - half]);
    below.unshift([x, middle + half]);
  }
  return smooth([...above, ...below], true);
};

const ribbons = [
  { d: dustRibbon(420, 420, 1100, 26, 120, 0), opacity: 0.55 },
  { d: dustRibbon(1100, 470, 1200, 20, 60, 2), opacity: 0.45 },
  { d: dustRibbon(760, 520, 1500, 14, 30, 4), opacity: 0.6 },
  { d: dustRibbon(1250, 150, 900, 30, 160, 1), opacity: 0.3 },
  { d: dustRibbon(250, 250, 700, 16, 80, 3), opacity: 0.35 },
];

/* ---------- The night's extras: a galaxy, more stars, lit cracks ---------- */

const nightRandom = makeRandom(151);
/** Roughly bell-shaped, -1 to 1, most near 0 */
const bell = () => (nightRandom() + nightRandom() + nightRandom()) / 1.5 - 1;

/** Where the galaxy's band runs: its middle, its slant, its length, its core */
const GALAXY = { x: 760, y: 300, angle: -24, length: 2000, core: -260 };

/** Stars crowded along the galaxy, in its own frame: x along, y across, thickest at the core */
const galaxyStars = Array.from({ length: 1800 }, () => {
  const x = bell() * GALAXY.length * 0.5;
  const thick = 1 + 1.4 * Math.exp(-(((x - GALAXY.core) / 380) ** 2));
  return {
    x: round(x),
    y: round(bell() * bell() * 120 * thick),
    r: round(0.3 + nightRandom() ** 5 * 1.2),
    opacity: round(0.25 + nightRandom() * 0.75),
  };
});
const STAR_COLORS = ["#cfe4ff", "#fff1d6", "#ffd2b0", "#e4d8ff"];
const brightGalaxyStars = Array.from({ length: 40 }, () => ({
  x: round(bell() * GALAXY.length * 0.45),
  y: round(bell() * 90),
  r: round(0.9 + nightRandom() * 0.9),
  color: STAR_COLORS[Math.floor(nightRandom() * STAR_COLORS.length)],
}));
/** Faint stars everywhere else, only seen at night */
const nightStars = Array.from({ length: 900 }, () => {
  const y = round(nightRandom() ** 1.25 * 660);
  return {
    x: round(nightRandom() * WIDTH),
    y,
    r: round(0.3 + nightRandom() ** 5 * 1.1),
    opacity: round((0.2 + nightRandom() * 0.6) * clamp(1 - y / 700, 0.1, 1)),
  };
});
/** And a few bright ones, tinted, with halos */
const brightNightStars = Array.from({ length: 28 }, () => ({
  x: round(nightRandom() * WIDTH),
  y: round(nightRandom() ** 1.4 * 520),
  r: round(1 + nightRandom() * 0.9),
  color: STAR_COLORS[Math.floor(nightRandom() * STAR_COLORS.length)],
}));

/**
 * A crack across the ground, flattened by distance: a jagged fissure,
 * widest in the middle, with a fork or two. By day it's a dark seam; at
 * night light wells up from it, in shafts.
 */
const crack = (
  x: number,
  y: number,
  length: number,
  width: number,
  seed: number,
) => {
  const random = makeRandom(seed);
  const count = 9;
  const spine: Point[] = Array.from({ length: count + 1 }, (_, index) => {
    const t = index / count;
    return [
      x + t * length + (random() - 0.5) * length * 0.04,
      y + Math.sin(t * 4 + seed) * width * 1.6 + (random() - 0.5) * width * 1.4,
    ];
  });
  const half = spine.map(
    (_, index) =>
      width *
      Math.sin((Math.PI * index) / count) ** 0.7 *
      (0.45 + random() * 0.7),
  );
  const forks = Array.from({ length: 2 }, () => {
    const index = 2 + Math.floor(random() * (count - 4));
    const from = spine[index];
    const side = random() < 0.5 ? -1 : 1;
    return sliver(
      from,
      [
        from[0] + length * (0.08 + random() * 0.12),
        from[1] + side * width * (2 + random() * 3),
      ],
      half[index] * 0.6,
      random,
    );
  });
  // Shafts rise where the crack is open widest
  const shafts = Array.from({ length: 2 + Math.floor(random() * 3) }, () => {
    const index = 2 + Math.floor(random() * (count - 3));
    const [sx, sy] = spine[index];
    const wide = half[index] * (3 + random() * 5);
    const tall = length * (0.25 + random() * 0.6);
    return {
      x: round(sx - wide),
      y: round(sy - tall),
      width: round(wide * 2),
      height: round(tall),
      opacity: round(0.45 + random() * 0.5),
    };
  });
  /** A band along the spine, from one fraction of the opening to another */
  const band = (above: number, below: number) =>
    shape([
      ...spine.map(([px, py], index): Point => [px, py - half[index] * above]),
      ...spine
        .map(([px, py], index): Point => [px, py + half[index] * below])
        .reverse(),
    ]);
  return {
    d: band(0.45, 0.55),
    forks,
    shafts,
    /** The far wall, which faces us and catches the light */
    wall: band(0.45, -0.05),
    /** What the light spreads from: the opening, a little wider */
    source: band(1.3, 1.5),
    /** Where the light comes from, deep in */
    core: band(0.12, 0.08),
  };
};

const midCracks = [crack(430, 772, 170, 2.5, 3), crack(1240, 790, 140, 2.2, 5)];
const nearCracks = [
  crack(150, 940, 420, 7, 7),
  crack(700, 880, 280, 5, 11),
  crack(1050, 972, 380, 8, 13),
];

/** Banks of dust low over the horizon */
const horizonClouds = (() => {
  const random = makeRandom(173);
  return Array.from({ length: 16 }, () => ({
    x: round(X0 + random() * (X1 - X0)),
    y: round(540 + random() * 80),
    rx: round(70 + random() * 170),
    ry: round(8 + random() * 16),
  }));
})();

/** Shafts of light from the sun, slanting down across the sky */
const shafts = [
  { angle: 18, width: 70, opacity: 0.5 },
  { angle: 27, width: 30, opacity: 0.7 },
  { angle: 38, width: 110, opacity: 0.35 },
  { angle: 52, width: 46, opacity: 0.5 },
];

/* ---------- Drawing ---------- */

const delay = (seconds: number) =>
  ({ "--delay": `${seconds}s` }) as CSSProperties;

const stop = (offset: string | number, color: string, opacity = 1) => (
  <stop offset={offset} style={{ stopColor: color, stopOpacity: opacity }} />
);

const Facets: FC<{ facets: Facet[]; family: string }> = ({
  facets,
  family,
}) => {
  const fills = tones(family);
  return facets.map(({ d, tone, opacity }, index) => (
    <path key={index} d={d} fill={fills[tone]} opacity={opacity} />
  ));
};

/** Haze over the foot of a range, thicker the lower it gets */
const Haze: FC<{ id: string; from: number; to: number; opacity: number }> = ({
  id,
  from,
  to,
  opacity,
}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        {stop(0, "var(--space-haze)", 0)}
        {stop(1, "var(--space-haze)", opacity)}
      </linearGradient>
    </defs>
    <rect
      x={X0}
      y={from}
      width={X1 - X0}
      height={to - from}
      fill={`url(#${id})`}
    />
  </>
);

const Strata: FC<{ strata: ReturnType<typeof strata> }> = ({ strata }) =>
  strata.map(({ d, isLight, opacity }, index) => (
    <path
      key={index}
      d={d}
      fill={isLight ? "var(--space-ground-light)" : "var(--space-ground-dark)"}
      opacity={opacity}
    />
  ));

const Boulders: FC<{
  boulders: ReturnType<typeof boulder>[];
  family: string;
}> = ({ boulders, family }) =>
  boulders.map(({ shadow, facets }, index) => (
    <g key={index}>
      <path d={shadow} fill="var(--space-cast)" opacity="0.35" />
      <Facets facets={facets} family={family} />
    </g>
  ));

/**
 * Rocks, each its base and the shapes painted on it, kept inside its
 * outline; their feet fade into what they stand in (sand, or haze), from
 * partway down
 */
const Rocks: FC<{
  rocks: Rock[];
  family: string;
  id: string;
  fade?: { color: string; opacity: number; from?: number };
}> = ({ rocks, family, id, fade }) => {
  const fills = tones(family);
  return (
    <>
      {rocks.some(({ shadow }) => shadow) && (
        <Blur id={`${id}-soft`} amount="3 1.5" />
      )}
      {rocks.some(({ grain }) => grain) && (
        <defs>
          {/* Pits and specks of the stone, kept within the rock */}
          <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.35 0.12"
              numOctaves="2"
              seed="5"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.1  0 0 0 0 0.02  0 0 0 0 0.12  2.6 0 0 0 -1.35"
            />
            <feComposite in2="SourceAlpha" operator="in" />
          </filter>
        </defs>
      )}
      {fade && (
        <defs>
          <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
            {stop(fade.from ?? 0.45, fade.color, 0)}
            {stop(1, fade.color, fade.opacity)}
          </linearGradient>
        </defs>
      )}
      {rocks.map(({ outline, shapes, shadow, grain }, index) => (
        <g key={index}>
          {shadow && (
            <path
              d={shadow}
              fill="var(--space-cast)"
              opacity="0.22"
              filter={`url(#${id}-soft)`}
            />
          )}
          <clipPath id={`${id}-${index}`}>
            <path d={outline} />
          </clipPath>
          <path d={outline} fill={fills[1]} />
          <g clipPath={`url(#${id}-${index})`}>
            {shapes.map(({ d, tone, opacity }, shape) => (
              <path key={shape} d={d} fill={fills[tone]} opacity={opacity} />
            ))}
          </g>
          {grain && (
            <path d={outline} filter={`url(#${id}-grain)`} opacity="0.24" />
          )}
          {fade && <path d={outline} fill={`url(#${id}-fade)`} />}
        </g>
      ))}
    </>
  );
};

/** Formations, farther first */
const formations = (cones: Cone[], seed: number) =>
  [...cones]
    .sort((a, b) => a.base - b.base)
    .flatMap((cone, index) => formation(cone, seed + index));

/** The ground's color, lighter toward the horizon: each layer's own copy */
const GroundGradient: FC<{ id: string }> = ({ id }) => (
  <defs>
    <linearGradient
      id={id}
      gradientUnits="userSpaceOnUse"
      x1="0"
      y1={FAR_BASE}
      x2="0"
      y2={HEIGHT}
    >
      {stop(0, "var(--space-ground-far)")}
      {stop(1, "var(--space-ground-near)")}
    </linearGradient>
  </defs>
);

/**
 * The sand's grain: blotches of lighter and darker ground, stretched
 * along it by distance, over a stretch of it
 */
const Grain: FC<{ id: string; top: number; opacity: number }> = ({
  id,
  top,
  opacity,
}) => (
  <>
    <defs>
      {(["dark", "light"] as const).map((tone, index) => (
        <filter
          key={tone}
          id={`${id}-${tone}`}
          x="0"
          y="0"
          width="1"
          height="1"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.005 0.05"
            numOctaves="3"
            seed={index * 7 + 2}
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.4 0 0 0 -1.05"
            result="blotches"
          />
          <feFlood floodColor={`var(--space-ground-${tone})`} />
          <feComposite in2="blotches" operator="in" />
        </filter>
      ))}
    </defs>
    {(["dark", "light"] as const).map((tone) => (
      <rect
        key={tone}
        x={X0}
        y={top}
        width={X1 - X0}
        height={HEIGHT + 20 - top}
        filter={`url(#${id}-${tone})`}
        opacity={opacity}
      />
    ))}
  </>
);

const Dunes: FC<{ dunes: ReturnType<typeof duneField> }> = ({ dunes }) =>
  dunes.map(({ body, lee, ripples, line }, index) => (
    <g key={index}>
      <path d={body} fill="var(--space-ground-light)" opacity="0.4" />
      <path d={lee} fill="var(--space-ground-dark)" opacity="0.45" />
      <g
        fill="none"
        stroke="var(--space-ground-dark)"
        strokeWidth={line}
        strokeLinecap="round"
        opacity="0.3"
      >
        {ripples.map((d, ripple) => (
          <path key={ripple} d={d} />
        ))}
      </g>
    </g>
  ));

/** Craters: the near wall in shade, the far wall lit, a lit rim */
const Craters: FC<{ craters: ReturnType<typeof craters> }> = ({ craters }) =>
  craters.map(({ cx, cy, rx, ry }, index) => (
    <g key={index}>
      {/* The far lip, catching the light; the near one is just sand */}
      <ellipse
        cx={round(cx - rx * 0.04)}
        cy={round(cy - ry * 0.22)}
        rx={round(rx * 1.04)}
        ry={round(ry * 1.05)}
        fill="var(--space-ground-light)"
        opacity="0.3"
      />
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="var(--space-ground-dark)"
        opacity="0.7"
      />
      <ellipse
        cx={round(cx + rx * 0.14)}
        cy={round(cy + ry * 0.25)}
        rx={round(rx * 0.8)}
        ry={round(ry * 0.68)}
        fill="var(--space-ground-far)"
        opacity="0.7"
      />
    </g>
  ));

/** A soft blur, for things far off or out of focus */
const Blur: FC<{ id: string; amount: number | string }> = ({ id, amount }) => (
  <defs>
    <filter id={id} x="-20%" y="-50%" width="140%" height="200%">
      <feGaussianBlur stdDeviation={amount} />
    </filter>
  </defs>
);

/**
 * The galaxy, at night, seen edge on: a band of glowing gas shaped by
 * noise, blue and violet with pink where stars are born, a brighter bulge
 * toward its core, dark filaments of dust down its middle, and stars
 * crowded along it, the brightest haloed. Drawn in its own frame, x along
 * the band and y across it.
 */
const Galaxy: FC = () => {
  const half = GALAXY.length / 2;
  const gas = [
    {
      id: "space-gas-violet",
      color: "#8d7bff",
      seed: 3,
      frequency: "0.0022 0.011",
      spread: 230,
      opacity: 0.75,
    },
    {
      id: "space-gas-blue",
      color: "#7ec8ff",
      seed: 5,
      frequency: "0.003 0.016",
      spread: 150,
      opacity: 0.55,
    },
    {
      id: "space-gas-pink",
      color: "#ff8cc6",
      seed: 7,
      frequency: "0.004 0.02",
      spread: 110,
      opacity: 0.45,
    },
  ];
  return (
    <g transform={`translate(${GALAXY.x} ${GALAXY.y}) rotate(${GALAXY.angle})`}>
      <defs>
        <radialGradient id="space-galaxy-glow">
          {stop(0, "#f4e8ff", 0.42)}
          {stop(0.35, "#a58cff", 0.18)}
          {stop(1, "#6a4bd8", 0)}
        </radialGradient>
        <radialGradient id="space-galaxy-fade">
          {stop(0, "#fff", 1)}
          {stop(0.55, "#fff", 0.55)}
          {stop(1, "#fff", 0)}
        </radialGradient>
        <radialGradient id="space-galaxy-bulge">
          {stop(0, "#fff6ea", 0.9)}
          {stop(0.3, "#ffd9c2", 0.5)}
          {stop(1, "#c69cff", 0)}
        </radialGradient>
        {gas.map(({ id, spread }) => (
          <mask key={id} id={`${id}-mask`}>
            <ellipse rx={half} ry={spread} fill="url(#space-galaxy-fade)" />
          </mask>
        ))}
        <mask id="space-galaxy-lanes-mask">
          <ellipse rx={half * 0.85} ry="42" fill="url(#space-galaxy-fade)" />
        </mask>
        {gas.map(({ id, seed, frequency }) => (
          <filter key={id} id={id} x="0" y="0" width="1" height="1">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={frequency}
              numOctaves="4"
              seed={seed}
              result="noise"
            />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.6 0 0 0 -0.95"
              result="wisps"
            />
            <feComposite in="SourceGraphic" in2="wisps" operator="in" />
          </filter>
        ))}
        <filter id="space-galaxy-lanes" x="0" y="0" width="1" height="1">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.005 0.045"
            numOctaves="4"
            seed="11"
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.2 0 0 0 -1.35"
            result="filaments"
          />
          <feComposite in="SourceGraphic" in2="filaments" operator="in" />
        </filter>
        <filter
          id="space-galaxy-soft"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter
          id="space-star-halo"
          x="-200%"
          y="-200%"
          width="500%"
          height="500%"
        >
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>

      <ellipse rx={half * 1.1} ry="200" fill="url(#space-galaxy-glow)" />
      {gas.map(({ id, color, spread, opacity }) => (
        <g key={id} mask={`url(#${id}-mask)`} opacity={opacity}>
          <rect
            x={-half}
            y={-spread}
            width={GALAXY.length}
            height={spread * 2}
            fill={color}
            filter={`url(#${id})`}
          />
        </g>
      ))}
      {/* The bulge toward the core, softly */}
      <ellipse
        cx={GALAXY.core}
        rx="300"
        ry="70"
        fill="url(#space-galaxy-bulge)"
        filter="url(#space-galaxy-soft)"
      />
      <g fill="#fff">
        {galaxyStars.map(({ x, y, r, opacity }, index) => (
          <circle key={index} cx={x} cy={y} r={r} opacity={opacity} />
        ))}
      </g>
      {/* Dust lanes, in front of most of the stars */}
      <g mask="url(#space-galaxy-lanes-mask)">
        <rect
          x={-half}
          y="-60"
          width={GALAXY.length}
          height="120"
          fill="#06030f"
          filter="url(#space-galaxy-lanes)"
          opacity="0.9"
        />
      </g>
      {/* The brightest stars, in front of the dust, with halos */}
      <g filter="url(#space-star-halo)">
        {brightGalaxyStars.map(({ x, y, r, color }, index) => (
          <circle
            key={index}
            cx={x}
            cy={y}
            r={r * 3}
            fill={color}
            opacity="0.7"
          />
        ))}
      </g>
      <g fill="#fff">
        {brightGalaxyStars.map(({ x, y, r }, index) => (
          <circle key={index} cx={x} cy={y} r={r} />
        ))}
      </g>
    </g>
  );
};

/**
 * Cracks in the ground. By day, dark seams. At night the light in them
 * shows: the seam glows, the sand around it catches the light, and shafts
 * of it rise.
 */
const Cracks: FC<{ cracks: ReturnType<typeof crack>[]; id: string }> = ({
  cracks,
  id,
}) => (
  <>
    <defs>
      {/*
        Light spilling onto the sand: the lip around the crack, blurred more
        along the ground than across it (it's seen at a slant), strongest
        where the crack is widest, and broken up by the sand's unevenness
        so it lands in patches rather than a smooth glow.
      */}
      <filter id={`${id}-spill`} x="-30%" y="-900%" width="160%" height="1900%">
        {/* The sand's unevenness: light lands stronger here, weaker there */}
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.025 0.12"
          numOctaves="3"
          seed="8"
          result="noise"
        />
        <feColorMatrix
          in="noise"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 -0.45"
          result="patches"
        />
        {/* Three falloffs: close and bright, a middle reach, a far haze */}
        <feGaussianBlur
          in="SourceGraphic"
          stdDeviation="2.5 1.2"
          result="close"
        />
        <feGaussianBlur
          in="SourceGraphic"
          stdDeviation="10 3.5"
          result="middle"
        />
        <feGaussianBlur in="SourceGraphic" stdDeviation="34 9" result="far" />
        <feComponentTransfer in="middle" result="middleStrong">
          <feFuncA type="linear" slope="2.2" />
        </feComponentTransfer>
        <feComposite
          in="middleStrong"
          in2="patches"
          operator="in"
          result="middlePatchy"
        />
        <feComposite in="far" in2="patches" operator="in" result="farPatchy" />
        <feComponentTransfer in="close" result="closeSoft">
          <feFuncA type="linear" slope="0.8" />
        </feComponentTransfer>
        <feComponentTransfer in="farPatchy" result="farSoft">
          <feFuncA type="linear" slope="4" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode in="farSoft" />
          <feMergeNode in="middlePatchy" />
          <feMergeNode in="closeSoft" />
        </feMerge>
      </filter>
      <filter id={`${id}-bloom`} x="-10%" y="-200%" width="120%" height="500%">
        <feGaussianBlur stdDeviation="1.4 0.8" />
      </filter>
    </defs>
    {cracks.map(({ d, forks, wall, core, source }, index) => (
      <g key={index}>
        <path
          d={source}
          fill="var(--space-crack-light)"
          filter={`url(#${id}-spill)`}
          opacity="var(--space-night)"
          style={{ mixBlendMode: "screen" }}
        />
        <path d={d} fill="var(--space-crack)" />
        {forks.map((fork, forkIndex) => (
          <path key={forkIndex} d={fork} fill="var(--space-crack)" />
        ))}
        <g opacity="var(--space-night)">
          <path d={wall} fill="var(--space-crack-light)" opacity="0.75" />
          <path d={core} fill="#f4ffff" filter={`url(#${id}-bloom)`} />
          <path d={core} fill="#ffffff" />
        </g>
      </g>
    ))}
  </>
);

/**
 * The shafts of light rising from the cracks, at night. Not part of the
 * scene's images but elements over them, so that they can blur what's
 * behind them, as light through dust does. Laid out in the scene's own
 * units, scaled and placed the way its images are.
 */
const Shafts: FC<{ cracks: ReturnType<typeof crack>[] }> = ({ cracks }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    const parent = element?.parentElement;
    if (!element || !parent) return;
    const observer = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = parent;
      // As preserveAspectRatio="xMidYMax slice" does it
      const scale = Math.max(width / WIDTH, height / HEIGHT);
      element.style.transform = `translate(${round((width - WIDTH * scale) / 2)}px, ${round(height - HEIGHT * scale)}px) scale(${scale.toFixed(4)})`;
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="space-shafts">
      {cracks.flatMap(({ shafts }, index) =>
        shafts.map(({ x, y, width, height, opacity }, shaft) => (
          <div
            key={`${index} ${shaft}`}
            className="space-shaft"
            style={{ left: x, top: y, width, height, opacity }}
          />
        )),
      )}
    </div>
  );
};

type PlanetLook = {
  seed: number;
  base: string;
  /** Colors its bands, storms and blotches are drawn from */
  palette?: string[];
  /** How many bands of cloud, for a gas giant */
  bands?: number;
  /** How much its clouds swirl, 0 for none */
  swirl?: number;
  /** Storms: where (as a fraction of its radius) and how big */
  storms?: [number, number, number][];
  /** Soft patches of another color, for a crust or ice */
  blotches?: number;
  craters?: number;
  /** Cracks across an icy crust, in this color */
  lineae?: string;
  /** Where a ring's shadow falls across it */
  ringShadow?: { rx: number; ry: number; width: number };
};

/** Everything outside a circle, to cut a planet's night side with */
const outside = (cx: number, cy: number, r: number, reach: number) =>
  `M${-reach} ${-reach}h${reach * 2}v${reach * 2}h${-reach * 2}Z${circle(cx, cy, r)}`;

/**
 * A planet, lit from the sun up and to the left. Its surface first (bands
 * of cloud pulled about by noise into swirls and storms, or a crust with
 * craters and cracks), then its shading: darker toward the limb, a bright
 * edge toward the sun with a thin glow of atmosphere, and the night side
 * coming on in three soft steps.
 */
const Planet: FC<{ id: string; r: number; look: PlanetLook }> = ({
  id,
  r,
  look,
}) => {
  const random = makeRandom(look.seed);
  const palette = look.palette ?? [look.base];
  const pick = () => palette[Math.floor(random() * palette.length)];
  const bandCount = look.bands ?? 0;
  const bands = Array.from({ length: bandCount }, (_, index) => ({
    y: -1.1 + (2.2 * (index + random() * 0.8)) / Math.max(bandCount, 1),
    thickness: 0.012 + random() ** 2 * 0.11,
    color: pick(),
    opacity: round(0.45 + random() * 0.55),
    phase: random() * 6,
  }));
  const blotches = Array.from({ length: look.blotches ?? 0 }, () => ({
    x: round((random() - 0.5) * 1.8 * r),
    y: round((random() - 0.5) * 1.8 * r),
    rx: round(r * (0.15 + random() * 0.35)),
    ry: round(r * (0.08 + random() * 0.2)),
    angle: round(random() * 180),
    color: pick(),
  }));
  const craters = Array.from({ length: look.craters ?? 0 }, () => {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * 0.92;
    const size = (0.03 + random() ** 2 * 0.13) * r;
    return {
      x: round(Math.cos(angle) * distance * r),
      y: round(Math.sin(angle) * distance * r),
      size: round(size),
      // Foreshortened toward the limb
      squash: round(Math.sqrt(1 - distance ** 2)),
      angle: round((angle * 180) / Math.PI),
    };
  });
  const lineae = look.lineae
    ? Array.from({ length: 9 }, () => {
        const start: Point = [
          (random() - 0.5) * 2.2 * r,
          (random() - 0.5) * 2.2 * r,
        ];
        const heading = random() * Math.PI;
        const points: Point[] = [start];
        for (let index = 1; index < 5; index++) {
          const turn = heading + (random() - 0.5) * 0.8;
          const [px, py] = points[index - 1];
          points.push([
            px + Math.cos(turn) * r * 0.35,
            py + Math.sin(turn) * r * 0.35,
          ]);
        }
        return {
          d: smooth(points),
          width: round(r * (0.008 + random() * 0.02)),
        };
      })
    : [];
  const swirl = look.swirl ?? 0;
  return (
    <>
      <defs>
        <clipPath id={id}>
          <circle r={r} />
        </clipPath>
        {swirl > 0 && (
          <filter
            id={`${id}-swirl`}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency={`${(1.4 / r).toFixed(4)} ${(5.5 / r).toFixed(4)}`}
              numOctaves="3"
              seed={look.seed}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={round(r * 0.16 * swirl)}
              xChannelSelector="R"
              yChannelSelector="G"
            />
            <feGaussianBlur stdDeviation="0.5" />
          </filter>
        )}
        <radialGradient
          id={`${id}-night`}
          gradientUnits="userSpaceOnUse"
          cx={-r * 0.5}
          cy={-r * 0.34}
          r={r * 1.62}
        >
          {stop(0.42, "#1f0729", 0)}
          {stop(0.6, "#1f0729", 0.32)}
          {stop(0.78, "#160420", 0.7)}
          {stop(1, "#12031a", 0.88)}
        </radialGradient>
        <radialGradient id={`${id}-limb`}>
          {stop(0.55, "#1a0622", 0)}
          {stop(0.85, "#1a0622", 0.18)}
          {stop(1, "#1a0622", 0.5)}
        </radialGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        <circle r={r} fill={look.base} />
        <g filter={swirl > 0 ? `url(#${id}-swirl)` : undefined}>
          {blotches.map(({ x, y, rx, ry, angle, color }, index) => (
            <ellipse
              key={index}
              rx={rx}
              ry={ry}
              transform={`translate(${x} ${y}) rotate(${angle})`}
              fill={color}
              opacity="0.4"
            />
          ))}
          {bands.map(({ y, thickness, color, opacity, phase }, index) => (
            <path
              key={index}
              d={dustRibbon(0, y * r, r * 2.8, thickness * r, -r * 0.08, phase)}
              fill={color}
              opacity={opacity}
            />
          ))}
          {look.storms?.map(([sx, sy, size], index) => (
            <g key={index} transform={`translate(${sx * r} ${sy * r})`}>
              <ellipse
                rx={size * r * 1.2}
                ry={size * r * 0.5}
                fill={palette[palette.length - 1]}
                opacity="0.35"
              />
              <ellipse
                rx={size * r}
                ry={size * r * 0.42}
                fill={palette[2 % palette.length]}
                opacity="0.85"
              />
              <ellipse
                cx={-size * r * 0.15}
                cy={-size * r * 0.05}
                rx={size * r * 0.55}
                ry={size * r * 0.2}
                fill={palette[0]}
                opacity="0.5"
              />
            </g>
          ))}
        </g>
        {craters.map(({ x, y, size, squash, angle }, index) => (
          <g key={index} transform={`translate(${x} ${y}) rotate(${angle})`}>
            {/* Shade inside the sunward wall, light on the far one */}
            <ellipse
              rx={size * squash}
              ry={size}
              fill="#2a1430"
              opacity="0.32"
            />
            <ellipse
              cx={size * squash * 0.2}
              rx={size * squash * 0.75}
              ry={size * 0.8}
              fill="#fff6ee"
              opacity="0.22"
            />
          </g>
        ))}
        {lineae.map(({ d, width }, index) => (
          <g key={index} fill="none" stroke={look.lineae} strokeLinecap="round">
            <path d={d} strokeWidth={width * 3} opacity="0.1" />
            <path d={d} strokeWidth={width * 0.6} opacity="0.35" />
          </g>
        ))}
        {look.ringShadow && (
          <ellipse
            cy={look.ringShadow.ry * 0.55}
            rx={look.ringShadow.rx}
            ry={look.ringShadow.ry}
            fill="none"
            stroke="#1c0626"
            strokeWidth={look.ringShadow.width}
            opacity="0.28"
          />
        )}
        <circle r={r} fill={`url(#${id}-limb)`} />
        {/* Bright along the edge toward the sun: a crisp, thin crescent */}
        <path
          d={`${circle(0, 0, r)}${circle(r * 0.035, r * 0.025, r)}`}
          fillRule="evenodd"
          fill="#fff4e2"
          opacity="0.55"
        />
        {/* The night side: darkening smoothly away from the sun... */}
        <circle r={r} fill={`url(#${id}-night)`} />
        {/* ...and the deepest of it as one clean crescent */}
        <path
          d={outside(-r * 0.34, -r * 0.23, r * 1.0, r * 2)}
          fillRule="evenodd"
          fill="#12031a"
          opacity="0.35"
        />
        {/* Dimmer at night */}
        <circle
          r={r}
          fill="var(--space-sky-1)"
          opacity="var(--space-planets-dim)"
        />
      </g>
    </>
  );
};

/** A ring system: many rings of dust and ice, with a gap or two */
const RING_BANDS = [
  { scale: 1, width: 0.022, color: "#d9b08f", opacity: 0.6 },
  { scale: 0.975, width: 0.03, color: "#f0d0ae", opacity: 0.95 },
  { scale: 0.945, width: 0.012, color: "#c99280", opacity: 0.9 },
  { scale: 0.925, width: 0.02, color: "#f4dcbd", opacity: 0.9 },
  // the gap
  { scale: 0.87, width: 0.035, color: "#e0b596", opacity: 1 },
  { scale: 0.835, width: 0.018, color: "#b9806f", opacity: 0.85 },
  { scale: 0.81, width: 0.022, color: "#e9c7a5", opacity: 0.8 },
  { scale: 0.78, width: 0.015, color: "#c99a86", opacity: 0.55 },
  { scale: 0.755, width: 0.012, color: "#d8b39b", opacity: 0.35 },
];

const Rings: FC<{
  rx: number;
  ry: number;
  half: "back" | "front";
  id: string;
  /** The planet's radius: it shades the far rings behind it */
  planet: number;
}> = ({ rx, ry, half, id, planet }) => {
  const ellipses = RING_BANDS.map(({ scale, width, color, opacity }) => (
    <ellipse
      key={scale}
      rx={rx * scale}
      ry={ry * scale}
      stroke={color}
      strokeWidth={rx * width}
      opacity={opacity}
    />
  ));
  return (
    <>
      <defs>
        <clipPath id={`${id}-${half}`}>
          <rect
            x={-rx * 1.5}
            y={half === "back" ? -ry * 3 : 0}
            width={rx * 3}
            height={ry * 3}
          />
        </clipPath>
        <mask id={`${id}-${half}-mask`}>
          <g fill="none" stroke="#fff">
            {RING_BANDS.map(({ scale, width }) => (
              <ellipse
                key={scale}
                rx={rx * scale}
                ry={ry * scale}
                strokeWidth={rx * width}
              />
            ))}
          </g>
        </mask>
      </defs>
      <g clipPath={`url(#${id}-${half})`} fill="none">
        {ellipses}
        <g mask={`url(#${id}-${half}-mask)`}>
          {/* Dimmer at night, like the planets */}
          <rect
            x={-rx * 1.2}
            y={-ry * 2}
            width={rx * 2.4}
            height={ry * 4}
            fill="var(--space-sky-1)"
            opacity="var(--space-planets-dim)"
          />
          {/* Behind the planet, its shadow falls across the rings */}
          {half === "back" && (
            <path
              d={`M${planet * 0.2} ${-ry * 2}L${planet * 1.15} ${-ry * 2}L${planet * 0.85} 0L${-planet * 0.1} 0Z`}
              fill="#12031a"
              opacity="0.6"
            />
          )}
        </g>
      </g>
    </>
  );
};

/* ---------- Layers ---------- */

/** How far each layer moves over the whole page, the nearest the most */
const DEPTHS = {
  sky: 40,
  stars: 40,
  sun: 50,
  planets: 80,
  far: 120,
  mid: 210,
  spires: 340,
  near: 540,
};
type LayerName = keyof typeof DEPTHS;

/** The layers that move but never change, drawn as images */
const STILL: LayerName[] = [
  "sky",
  "sun",
  "planets",
  "far",
  "mid",
  "spires",
  "near",
];

type Scheme = "light" | "dark";

/** Reads the space theme's CSS variables as one color scheme has them */
const readVariables = (scheme: Scheme) => {
  const probe = document.createElement("div");
  probe.hidden = true;
  probe.className = scheme === "dark" ? "theme-space dark" : "theme-space";
  document.body.append(probe);
  const style = getComputedStyle(probe);
  const values = new Map<string, string>();
  return {
    read: (name: string) => {
      if (!values.has(name))
        values.set(name, style.getPropertyValue(name).trim());
      return values.get(name)!;
    },
    remove: () => probe.remove(),
  };
};

/** A layer's SVG as an image, with a color scheme's values in it */
const toImage = (
  svg: SVGSVGElement,
  scheme: Scheme,
  read: (name: string) => string,
) => {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(WIDTH));
  copy.setAttribute("height", String(HEIGHT));
  copy.removeAttribute("class");
  if (scheme === "dark") {
    for (const element of Array.from(
      copy.querySelectorAll("[data-dark-transform]"),
    )) {
      element.setAttribute(
        "transform",
        element.getAttribute("data-dark-transform")!,
      );
    }
  }
  // What this scheme doesn't show at all (the night's galaxy, by day) needn't
  // be drawn, filters and all
  for (const element of Array.from(
    copy.querySelectorAll("[opacity^='var(']"),
  )) {
    const name = element.getAttribute("opacity")!.slice(4, -1);
    if (parseFloat(read(name)) === 0) element.remove();
  }
  const markup = new XMLSerializer()
    .serializeToString(copy)
    .replace(/var\((--[\w-]+)\)/g, (match, name) => read(name) || match);
  return URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
};

export const SpaceScene: FC = () => {
  const layerRefs = useRef<Partial<Record<LayerName, HTMLDivElement | null>>>(
    {},
  );
  const sourceRefs = useRef<Partial<Record<LayerName, SVGSVGElement | null>>>(
    {},
  );
  const [images, setImages] = useState<
    Partial<Record<LayerName, Record<Scheme, string>>>
  >({});

  // Panels lean toward the cursor, more for small ones (see app/globals.css)
  useEffect(() => {
    let current: HTMLElement | null = null;
    const settle = () => {
      if (!current) return;
      for (const name of ["--tilt-x", "--tilt-y"])
        current.style.removeProperty(name);
      current = null;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (
        event.pointerType !== "mouse" ||
        !document.body.classList.contains("theme-space")
      )
        return settle();
      const panel =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(".squircle-corners, .text-panel")
          : null;
      if (panel !== current) settle();
      if (!panel) return;
      current = panel;
      const rect = panel.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const degrees =
        clamp(480 / Math.max(rect.width, rect.height), 0.2, 1) * 9;
      panel.style.setProperty("--tilt-x", `${round((x - 0.5) * degrees)}deg`);
      panel.style.setProperty("--tilt-y", `${round((0.5 - y) * degrees)}deg`);
      panel.style.setProperty("--glare-x", `${round(x * 100)}%`);
      panel.style.setProperty("--glare-y", `${round(y * 100)}%`);
    };
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", settle);
    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", settle);
    };
  }, []);

  // Made when the browser has a moment, long before the theme is picked
  useEffect(() => {
    const urls: string[] = [];
    const make = () => {
      const schemes = {
        light: readVariables("light"),
        dark: readVariables("dark"),
      };
      const made: Partial<Record<LayerName, Record<Scheme, string>>> = {};
      for (const name of STILL) {
        const svg = sourceRefs.current[name];
        if (!svg) continue;
        made[name] = {
          light: toImage(svg, "light", schemes.light.read),
          dark: toImage(svg, "dark", schemes.dark.read),
        };
        urls.push(made[name].light, made[name].dark);
      }
      schemes.light.remove();
      schemes.dark.remove();
      setImages(made);
      // Decoded now, so the theme's first showing doesn't stall on them
      for (const url of urls) {
        const image = new Image();
        image.src = url;
        image.decode().catch(() => {});
      }
    };
    // Safari has no requestIdleCallback
    const isIdleCallback = "requestIdleCallback" in window;
    const handle = isIdleCallback
      ? requestIdleCallback(make, { timeout: 1500 })
      : window.setTimeout(make, 300);
    return () => {
      if (isIdleCallback) cancelIdleCallback(handle);
      else clearTimeout(handle);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const isReduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - innerHeight;
      // Without motion, a fixed view partway in
      const progress = isReduced.matches
        ? 0.3
        : scrollable > 0
          ? clamp(scrollY / scrollable, 0, 1)
          : 0;
      for (const [name, depth] of Object.entries(DEPTHS)) {
        const layer = layerRefs.current[name as LayerName];
        if (layer)
          layer.style.transform = `translate3d(0, ${round(-progress * depth)}px, 0)`;
      }
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, []);

  /** The still layers' SVG, kept out of sight to make their images from */
  const sources: ReactNode[] = [];

  /** A layer, tall enough that moving it never uncovers its bottom */
  const layer = (name: LayerName, children: ReactNode, over?: ReactNode) => {
    const svgProps = {
      viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
      preserveAspectRatio: "xMidYMax slice",
    };
    const isStill = STILL.includes(name);
    if (isStill) {
      sources.push(
        <svg
          key={name}
          ref={(element) => {
            sourceRefs.current[name] = element;
          }}
          {...svgProps}
        >
          {children}
        </svg>,
      );
    }
    const image = images[name];
    return (
      <div
        ref={(element) => {
          layerRefs.current[name] = element;
        }}
        className={`space-layer space-layer-${name} absolute inset-x-0 top-0`}
        style={{ height: `calc(100lvh + ${Math.max(DEPTHS[name], 0)}px)` }}
      >
        {isStill ? (
          image &&
          (["light", "dark"] as const).map((scheme) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={scheme}
              src={image[scheme]}
              alt=""
              decoding="async"
              className={`space-image space-image-${scheme}`}
            />
          ))
        ) : (
          <svg
            {...svgProps}
            className="absolute inset-0 w-full h-full overflow-visible"
          >
            {children}
          </svg>
        )}
        {over}
      </div>
    );
  };

  const layers = (
    <div
      aria-hidden
      className="space-only fixed inset-0 -z-10 overflow-hidden pointer-events-none"
    >
      {layer(
        "sky",
        <>
          <defs>
            <linearGradient id="space-sky" x1="0" y1="0" x2="0" y2="1">
              {stop(0, "var(--space-sky-1)")}
              {stop(0.3, "var(--space-sky-2)")}
              {stop(0.48, "var(--space-sky-3)")}
              {stop(0.58, "var(--space-sky-4)")}
              {stop(0.66, "var(--space-sky-5)")}
            </linearGradient>
          </defs>
          <rect width={WIDTH} height={HEIGHT} fill="url(#space-sky)" />
          <defs>
            <radialGradient id="space-star-glow">
              {stop(0, "#fff", 0.85)}
              {stop(0.22, "#fff", 0.22)}
              {stop(1, "#fff", 0)}
            </radialGradient>
          </defs>
          <g opacity="var(--space-stars-opacity)">
            {fieldStars.map(({ x, y, r, opacity, tint }, index) => (
              <circle
                key={index}
                cx={x}
                cy={y}
                r={r}
                opacity={opacity}
                fill={tint}
              />
            ))}
            {/* The brighter ones, a little bloom around them */}
            {fieldStars
              .filter(({ r }) => r > 1)
              .map(({ x, y, r, opacity }, index) => (
                <circle
                  key={index}
                  cx={x}
                  cy={y}
                  r={r * 5}
                  fill="url(#space-star-glow)"
                  opacity={round(opacity * 0.5)}
                />
              ))}
          </g>
          {/* Only at night: the faint stars, the brightest with halos, the galaxy */}
          <g opacity="var(--space-night)">
            <defs>
              <filter
                id="space-night-halo"
                x="-200%"
                y="-200%"
                width="500%"
                height="500%"
              >
                <feGaussianBlur stdDeviation="2.5" />
              </filter>
            </defs>
            <g fill="#fff">
              {nightStars.map(({ x, y, r, opacity }, index) => (
                <circle key={index} cx={x} cy={y} r={r} opacity={opacity} />
              ))}
            </g>
            <g filter="url(#space-night-halo)">
              {brightNightStars.map(({ x, y, r, color }, index) => (
                <circle
                  key={index}
                  cx={x}
                  cy={y}
                  r={r * 3.5}
                  fill={color}
                  opacity="0.6"
                />
              ))}
            </g>
            <g fill="#fff">
              {brightNightStars.map(({ x, y, r }, index) => (
                <circle key={index} cx={x} cy={y} r={r} />
              ))}
            </g>
            <Galaxy />
          </g>
          <g fill="var(--space-dust)" opacity="var(--space-dust-opacity)">
            {ribbons.map(({ d, opacity }, index) => (
              <path key={index} d={d} opacity={opacity} />
            ))}
          </g>
          {/* Banks of dust low over the horizon, lit from above, soft */}
          <Blur id="space-cloud-blur" amount="7 4" />
          <g filter="url(#space-cloud-blur)">
            {horizonClouds.map(({ x, y, rx, ry }, index) => (
              <g key={index}>
                <ellipse
                  cx={x}
                  cy={y + ry * 0.4}
                  rx={rx}
                  ry={ry}
                  fill="var(--space-sky-3)"
                  opacity="0.5"
                />
                <ellipse
                  cx={x - rx * 0.1}
                  cy={y}
                  rx={rx * 0.85}
                  ry={ry * 0.7}
                  fill="var(--space-dust)"
                  opacity="var(--space-dust-opacity)"
                />
              </g>
            ))}
          </g>
        </>,
      )}
      {layer(
        "stars",
        <>
          <defs>
            <radialGradient id="space-twinkle-glow">
              {stop(0, "#fff", 0.75)}
              {stop(0.18, "#fff", 0.28)}
              {stop(1, "#fff", 0)}
            </radialGradient>
            <linearGradient id="space-spike-x" x1="0" y1="0" x2="1" y2="0">
              {stop(0, "#fff", 0)}
              {stop(0.5, "#fff", 0.5)}
              {stop(1, "#fff", 0)}
            </linearGradient>
            <linearGradient id="space-spike-y" x1="0" y1="0" x2="0" y2="1">
              {stop(0, "#fff", 0)}
              {stop(0.5, "#fff", 0.5)}
              {stop(1, "#fff", 0)}
            </linearGradient>
          </defs>
          <g className="space-stars">
            {twinklingStars.map(({ x, y, r, delay: seconds }, index) => (
              <g key={index} className="space-twinkle" style={delay(seconds)}>
                <circle
                  cx={x}
                  cy={y}
                  r={round(r * 4.5)}
                  fill="url(#space-twinkle-glow)"
                />
                <circle cx={x} cy={y} r={round(r * 0.65)} />
                {/* Only the brightest show the faint spikes a lens gives */}
                {index < 6 && (
                  <>
                    <rect
                      x={round(x - r * 10)}
                      y={round(y - 0.3)}
                      width={round(r * 20)}
                      height="0.6"
                      fill="url(#space-spike-x)"
                    />
                    <rect
                      x={round(x - 0.3)}
                      y={round(y - r * 10)}
                      width="0.6"
                      height={round(r * 20)}
                      fill="url(#space-spike-y)"
                    />
                  </>
                )}
              </g>
            ))}
          </g>
          <path
            d="M1180 70L860 190"
            className="space-shooting-star"
            style={delay(3)}
          />
          <path
            d="M520 50L260 160"
            className="space-shooting-star"
            style={delay(9)}
          />
        </>,
      )}
      {layer(
        "sun",
        // At night, the sun is down behind the mountains: only its glow is left
        <g
          transform={`translate(${SUN[0]} ${SUN[1]})`}
          data-dark-transform={`translate(${SUN[0]} ${SUN[1] + 470})`}
        >
          <g fill="var(--space-sun-ray)" opacity="var(--space-rays-opacity)">
            {shafts.map(({ angle, width, opacity }, index) => (
              <path
                key={index}
                d={`M0 ${-width * 0.15}L1900 ${-width}V${width}L0 ${width * 0.15}Z`}
                transform={`rotate(${angle})`}
                opacity={opacity * 0.25}
              />
            ))}
          </g>
          <radialGradient id="space-halo">
            {stop(0.2, "var(--space-sun-glow)", 0.5)}
            {stop(0.45, "var(--space-sun-glow)", 0.16)}
            {stop(1, "var(--space-sun-glow)", 0)}
          </radialGradient>
          <circle
            r="260"
            fill="url(#space-halo)"
            opacity="var(--space-halo-opacity)"
          />
          <circle r="80" fill="var(--space-sun-glow)" opacity="0.25" />
          <circle r="54" fill="var(--space-sun-core)" />
        </g>,
      )}
      {layer(
        "planets",
        <g>
          {/* A pale giant, low in the haze over the horizon */}
          {/* Plain sky behind the pale planet, so the galaxy and stars stay behind it */}
          <defs>
            <linearGradient
              id="space-sky-behind"
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="0"
              y2={HEIGHT}
            >
              {stop(0, "var(--space-sky-1)")}
              {stop(0.3, "var(--space-sky-2)")}
              {stop(0.48, "var(--space-sky-3)")}
              {stop(0.58, "var(--space-sky-4)")}
              {stop(0.66, "var(--space-sky-5)")}
            </linearGradient>
          </defs>
          <circle cx="250" cy="560" r="170" fill="url(#space-sky-behind)" />
          <g transform="translate(250 560) rotate(-8)" opacity="0.55">
            <Planet
              id="space-pale"
              r={170}
              look={{
                seed: 31,
                base: "#f0c3b2",
                palette: [
                  "#f7d6c4",
                  "#e2a8a4",
                  "#e8b3a6",
                  "#d7979c",
                  "#c98a95",
                ],
                bands: 18,
                swirl: 0.5,
              }}
            />
          </g>
          {/* The ringed giant */}
          <g transform="translate(1290 260) rotate(18)">
            <Rings
              id="space-giant-rings"
              rx={420}
              ry={74}
              half="back"
              planet={230}
            />
            <Planet
              id="space-giant"
              r={230}
              look={{
                seed: 17,
                base: "#e6b089",
                palette: [
                  "#f8e2c0",
                  "#f0c99c",
                  "#d4927a",
                  "#e3ad82",
                  "#c97c68",
                  "#b86a70",
                  "#a9586c",
                  "#e8b48c",
                  "#8f4566",
                ],
                bands: 38,
                swirl: 1,
                storms: [
                  [-0.25, 0.32, 0.14],
                  [0.3, -0.42, 0.06],
                  [-0.52, -0.12, 0.045],
                ],
                ringShadow: { rx: 420, ry: 74, width: 34 },
              }}
            />
            <Rings
              id="space-giant-rings"
              rx={420}
              ry={74}
              half="front"
              planet={230}
            />
          </g>
          {/* A small icy world, cracked across, and a cratered moon */}
          <g transform="translate(360 150) rotate(-20)">
            <Planet
              id="space-ice"
              r={50}
              look={{
                seed: 41,
                base: "#e4e8f0",
                palette: ["#b9c6dc", "#f6ebe2", "#cdb4bc", "#a9b9d4"],
                blotches: 14,
                craters: 7,
                lineae: "#9a5a4c",
              }}
            />
          </g>
          <g transform="translate(800 70)">
            <Planet
              id="space-moon"
              r={15}
              look={{
                seed: 43,
                base: "#e9dde6",
                palette: ["#d6c6d2", "#f2e8ee"],
                blotches: 4,
                craters: 6,
              }}
            />
          </g>
        </g>,
      )}
      {layer(
        "far",
        <>
          {/* The farthest peaks, blurred by distance and pale with haze */}
          <Blur id="space-distant-blur" amount="1.4" />
          <g filter="url(#space-distant-blur)" opacity="0.6">
            <Rocks rocks={distantRocks} family="far" id="space-distant" />
          </g>
          <Haze
            id="space-distant-haze"
            from={FAR_BASE - 140}
            to={FAR_BASE}
            opacity={0.55}
          />
          <Rocks rocks={farRocks} family="far" id="space-far" />
          <Rocks rocks={farButtes} family="far" id="space-far-butte" />
          <Haze
            id="space-far-haze"
            from={FAR_BASE - 170}
            to={FAR_BASE}
            opacity={0.6}
          />
          <GroundGradient id="space-ground" />
          <rect
            x={X0}
            y={FAR_BASE - 4}
            width={X1 - X0}
            height={HEIGHT - FAR_BASE + 24}
            fill="url(#space-ground)"
          />
          <Grain id="space-far-grain" top={FAR_BASE} opacity={0.35} />
          <Strata strata={farStrata} />
          <Dunes dunes={farDunes} />
          {/* Haze lying over the plain where it meets the mountains */}
          <Blur id="space-horizon-blur" amount="16 6" />
          <ellipse
            cx={WIDTH / 2}
            cy={FAR_BASE + 4}
            rx={WIDTH * 0.75}
            ry="20"
            fill="var(--space-haze)"
            opacity="0.7"
            filter="url(#space-horizon-blur)"
          />
        </>,
      )}
      {layer(
        "mid",
        <>
          <Rocks
            rocks={midRocks}
            family="mid"
            id="space-mid"
            fade={{ color: "var(--space-haze)", opacity: 0.55 }}
          />
          <Haze
            id="space-mid-haze"
            from={MID_BASE - 140}
            to={MID_BASE + 20}
            opacity={0.35}
          />
          <Rocks
            rocks={foothills}
            family="mid"
            id="space-foothill"
            fade={{ color: "var(--space-haze)", opacity: 0.6 }}
          />
          <GroundGradient id="space-ground-mid" />
          <path
            d={dunes(71, MID_BASE + 30, 12)}
            fill="url(#space-ground-mid)"
          />
          {/* Where the plain meets the hills, haze lies on the ground */}
          <Blur id="space-mid-blur" amount="14 5" />
          <rect
            x={X0}
            y={MID_BASE + 14}
            width={X1 - X0}
            height="26"
            fill="var(--space-haze)"
            opacity="0.45"
            filter="url(#space-mid-blur)"
          />
          <Grain id="space-mid-grain" top={MID_BASE + 20} opacity={0.45} />
          <Strata strata={midStrata} />
          <Dunes dunes={midDunes} />
          <Craters craters={midCraters} />
          <Cracks cracks={midCracks} id="space-mid-crack" />
          <Rocks
            rocks={midButtes}
            family="mid"
            id="space-mid-butte"
            fade={{ color: "var(--space-ground-far)", opacity: 0.9, from: 0.7 }}
          />
          <Boulders boulders={midPebbles} family="mid" />
          <Boulders boulders={midBoulders} family="mid" />
          <Rocks
            rocks={formations(midCones, 81)}
            family="mid"
            id="space-mid-spire"
            fade={{ color: "var(--space-ground-far)", opacity: 0.9, from: 0.7 }}
          />
        </>,
        <Shafts cracks={midCracks} />,
      )}
      {layer(
        "spires",
        <>
          <GroundGradient id="space-ground-near" />
          <path d={dunes(73, 818, 22)} fill="url(#space-ground-near)" />
          <path
            d={dunes(73, 818, 22)}
            fill="none"
            stroke="var(--space-ground-light)"
            strokeWidth="3"
            opacity="0.6"
          />
          <Grain id="space-near-grain" top={800} opacity={0.5} />
          <Strata strata={nearStrata} />
          <Dunes dunes={nearDunes} />
          <Craters craters={nearCraters} />
          <Cracks cracks={nearCracks} id="space-near-crack" />
          <Boulders boulders={nearPebbles} family="spire" />
          <Rocks
            rocks={formations(nearCones, 91)}
            family="spire"
            id="space-spire"
            fade={{
              color: "var(--space-ground-near)",
              opacity: 0.85,
              from: 0.72,
            }}
          />
          <Boulders boulders={nearBoulders} family="spire" />
        </>,
        <Shafts cracks={nearCracks} />,
      )}
      {layer(
        "near",
        <>
          <defs>
            <linearGradient id="space-ledge-shade" x1="0" y1="0" x2="0" y2="1">
              {stop(0, "var(--space-cast)", 0)}
              {stop(0.5, "var(--space-cast)", 0.15)}
              {stop(1, "var(--space-cast)", 0.45)}
            </linearGradient>
          </defs>
          {[leftLedge, rightLedge].map(({ facets, face, pebbles }, index) => (
            <g key={index}>
              <Facets facets={facets} family="spire" />
              {/* The face darkens toward its foot, away from the sky */}
              <path d={face} fill="url(#space-ledge-shade)" />
              <Boulders boulders={pebbles} family="spire" />
            </g>
          ))}
          <Rocks rocks={ledgeRocks} family="spire" id="space-ledge-rock" />
          <Boulders boulders={ledgeBoulders} family="spire" />
        </>,
      )}
    </div>
  );

  return (
    <>
      {layers}
      {/* Never shown, so previews leave it out of their copy (PreviewLens) */}
      <div hidden data-lens-skip>
        {sources}
      </div>
    </>
  );
};
