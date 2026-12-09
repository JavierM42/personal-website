import classNames from "classnames";
import { FC, KeyboardEvent, useId, useRef, useState } from "react";
import { SectionHeader } from "../SectionHeader";
import { roles, skills } from "./roles";

const Tag: FC<{ children: string }> = ({ children }) => (
  <li className="px-2.5 py-0.5 text-sm rounded-full bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
    {children}
  </li>
);

/** "September 2023 – June 2024" → "Sep 2023 – Jun 2024" */
const shortDates = (dates: string) =>
  dates.replace(/\b([A-Z][a-z]{2})[a-z]+/g, "$1");

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "May 2019" → months since year 0 */
const toMonth = (date: string) => {
  const [month, year] = date.trim().split(" ");
  return Number(year) * 12 + MONTHS.indexOf(month);
};

/** Timeline scale */
const PX_PER_MONTH = 6;
/** Room for a label (name and dates) before the next one */
const LABEL_HEIGHT = 44;
/** A consultancy's line, on the left of its roles' lanes */
const BAND_LINE_WIDTH = 4;
const BAND_LINE_GAP = 4;
/** A role of its own (not through a consultancy) */
const OWN_BAR_WIDTH = 14;
/**
 * A consultancy's roles: its line, the gap and a role's bar add up to the
 * width of a role of its own.
 */
const LANE_WIDTH = OWN_BAR_WIDTH - BAND_LINE_WIDTH - BAND_LINE_GAP;
/** Between a consultancy's roles that ran side by side */
const LANE_GAP = BAND_LINE_GAP;
/** A consultancy's line sticks up past its roles by this much, for its heading */
const BAND_HEADER = LABEL_HEIGHT;

/**
 * Each role as a span of months, end exclusive: a role ending in May and one
 * starting in May touch without overlapping.
 */
const spans = roles.map(({ dates }) => {
  const [start, end] = dates.split("–").map(toMonth);
  return { start, end };
});
const timelineEnd = Math.max(...spans.map(({ end }) => end));
const timelineStart = Math.min(...spans.map(({ start }) => start));

/**
 * Roles through a consultancy sit in lanes inside its band, side by side
 * where they overlap (RetroAlly ran alongside Emeritus).
 */
const lanes = roles.map(() => 0);
const laneEnds: number[] = [];
roles
  .map((role, index) => ({ role, index }))
  .filter(({ role }) => role.via)
  .sort((a, b) => spans[a.index].start - spans[b.index].start)
  .forEach(({ index }) => {
    const lane = laneEnds.findIndex((end) => end <= spans[index].start);
    lanes[index] = lane === -1 ? laneEnds.length : lane;
    laneEnds[lanes[index]] = spans[index].end;
  });
const laneCount = Math.max(1, laneEnds.length);
const bandWidth =
  BAND_LINE_WIDTH +
  BAND_LINE_GAP +
  laneCount * LANE_WIDTH +
  (laneCount - 1) * LANE_GAP;
const laneX = (lane: number) =>
  BAND_LINE_WIDTH + BAND_LINE_GAP + lane * (LANE_WIDTH + LANE_GAP);
const labelsX = bandWidth + 16;

/** A consultancy's band: its line and heading, over its own dates */
const bands = roles.flatMap((role, index) =>
  role.isConsultancy ? [{ index, ...spans[index] }] : [],
);

/** Stretches of time with no role in them, however long, take only this */
const EMPTY_GAP = 4;

/** The stretches with a role in them, newest first */
const covered = spans
  .filter((_, index) => !roles[index].isConsultancy)
  .sort((a, b) => a.start - b.start)
  .reduce<{ start: number; end: number }[]>((merged, span) => {
    const last = merged.at(-1);
    if (last && span.start <= last.end) last.end = Math.max(last.end, span.end);
    else merged.push({ ...span });
    return merged;
  }, [])
  .reverse();

/**
 * Months to pixels down from the top: proportional while there's a role,
 * EMPTY_GAP for each stretch without one. The months of a band and before it
 * sit lower by its header, which takes the room above its newest role.
 */
const toY = (month: number) => {
  let y = 0;
  for (const { start, end } of covered) {
    if (month >= end) break;
    if (month >= start) {
      y += (end - month) * PX_PER_MONTH;
      break;
    }
    y += (end - start) * PX_PER_MONTH + EMPTY_GAP;
  }
  return y + bands.filter(({ end }) => end >= month).length * BAND_HEADER;
};

/**
 * Each role's bar, from its newest month down. A consultancy's is its line,
 * sticking up past its roles for its heading.
 */
const bars = roles.map((role, index) => {
  const { start, end } = spans[index];
  if (role.isConsultancy) {
    // Inset 1px at the top, like the other bars, so it doesn't touch the role before it
    const top = toY(end) - BAND_HEADER + 1;
    return {
      top,
      height: toY(start) - top - 1,
      left: 0,
      width: BAND_LINE_WIDTH,
    };
  }
  return {
    top: toY(end) + 1,
    height: (end - start) * PX_PER_MONTH - 2,
    left: role.via ? laneX(lanes[index]) : 0,
    width: role.via ? LANE_WIDTH : OWN_BAR_WIDTH,
  };
});

/**
 * Labels at the tops of their bars, nudged down where they'd collide. A
 * consultancy's sits left, over its roles', as their heading.
 */
const labelYs: number[] = [];
roles.forEach((_, index) => {
  const previous = labelYs[index - 1];
  labelYs[index] = Math.max(
    roles[index].isConsultancy ? bars[index].top : toY(spans[index].end),
    previous === undefined ? 0 : previous + LABEL_HEIGHT,
  );
});
const labelXs = roles.map((role) =>
  role.isConsultancy ? BAND_LINE_WIDTH + BAND_LINE_GAP : labelsX,
);
const timelineHeight = Math.max(
  toY(timelineStart),
  labelYs[labelYs.length - 1] + LABEL_HEIGHT,
);

/** A label's text, a little shorter than the room it's given */
const LABEL_TEXT_HEIGHT = LABEL_HEIGHT - 4;

/**
 * Each role's row, its click and hover area: from the top of its bar or
 * label to the bottom of the lower one, full width. Rows don't overlap:
 * where bars run side by side, a row starts below the previous label and
 * ends where the next row starts. The bars stay clickable on top, so a click
 * on one always picks its own role.
 */
const rowTops = roles.map((_, index) =>
  Math.max(
    Math.min(labelYs[index], bars[index].top),
    index === 0 ? 0 : labelYs[index - 1] + LABEL_TEXT_HEIGHT,
  ),
);
const rows = roles.map((_, index) => {
  const top = rowTops[index];
  const bottom = Math.min(
    Math.max(
      bars[index].top + bars[index].height,
      labelYs[index] + LABEL_TEXT_HEIGHT,
    ),
    rowTops[index + 1] ?? Infinity,
  );
  // A consultancy's roles start right of its line, so lighting up doesn't cover it
  const left =
    roles[index].via || roles[index].isConsultancy ? BAND_LINE_WIDTH + 2 : 0;
  return { top, height: bottom - top, left };
});

/**
 * Roles as tabs: a timeline to select from on the left (above on small
 * screens), each role a bar as long as it lasted, and the selected role's
 * details on the right.
 */
export const WorkExperience: FC = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const tabId = (index: number) => `${id}-tab-${index}`;
  const panelId = `${id}-panel`;

  const select = (index: number) => {
    setSelectedIndex(index);
    tabRefs.current[index]?.focus();
  };

  // Arrow keys move between roles, like any tab list
  const onKeyDown = (event: KeyboardEvent) => {
    const last = roles.length - 1;
    const next = {
      ArrowDown: Math.min(selectedIndex + 1, last),
      ArrowRight: Math.min(selectedIndex + 1, last),
      ArrowUp: Math.max(selectedIndex - 1, 0),
      ArrowLeft: Math.max(selectedIndex - 1, 0),
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
  };

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const hoverProps = (index: number) => ({
    onMouseEnter: () => setHoveredIndex(index),
    onMouseLeave: () => setHoveredIndex(null),
  });

  const renderBar = (index: number) => {
    const isSelected = index === selectedIndex;
    const isHovered = index === hoveredIndex;
    return (
      <div
        key={roles[index].company}
        aria-hidden
        onClick={() => setSelectedIndex(index)}
        {...hoverProps(index)}
        className={classNames(
          "absolute cursor-pointer transition-colors",
          isSelected
            ? "bg-neutral-900 dark:bg-neutral-100"
            : isHovered
              ? "bg-neutral-500"
              : "bg-neutral-300 dark:bg-neutral-700",
        )}
        style={bars[index]}
      />
    );
  };

  const renderTab = (index: number) => {
    const role = roles[index];
    const isSelected = index === selectedIndex;
    const isHovered = index === hoveredIndex;
    return (
      <button
        key={role.company}
        ref={(element) => {
          tabRefs.current[index] = element;
        }}
        id={tabId(index)}
        type="button"
        role="tab"
        aria-selected={isSelected}
        aria-controls={panelId}
        tabIndex={isSelected ? 0 : -1}
        onClick={() => setSelectedIndex(index)}
        {...hoverProps(index)}
        className={classNames(
          "absolute right-0 block text-left transition-colors focus-visible:outline-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100",
          isHovered && !isSelected && "bg-neutral-100 dark:bg-neutral-900",
        )}
        style={rows[index]}
      >
        <span
          className="absolute flex flex-col"
          style={{
            top: labelYs[index] - rows[index].top,
            left: labelXs[index] - rows[index].left,
          }}
        >
          <span
            className={classNames(
              "leading-snug transition-colors",
              role.via ? "font-semibold" : "text-xl font-bold",
              isSelected
                ? "text-neutral-900 dark:text-neutral-100"
                : isHovered
                  ? "text-neutral-800 dark:text-neutral-200"
                  : "text-neutral-500 dark:text-neutral-400",
            )}
          >
            {role.company}
          </span>
          <span className="text-xs leading-snug text-neutral-500 whitespace-nowrap">
            {shortDates(role.dates)}
          </span>
        </span>
      </button>
    );
  };

  const { company, website, via, summary, description, highlights, stack } =
    roles[selectedIndex];

  return (
    <section className="max-w-4xl mx-auto">
      <SectionHeader id="work-experience" heading="Work" />
      <ul aria-label="Skills" className="flex flex-wrap gap-2 mb-10">
        {skills.map((skill) => (
          <Tag key={skill}>{skill}</Tag>
        ))}
      </ul>
      <div className="grid gap-10 md:grid-cols-[15rem_1fr]">
        <div
          role="tablist"
          aria-label="Roles"
          aria-orientation="vertical"
          onKeyDown={onKeyDown}
          className="relative"
          style={{ height: timelineHeight }}
        >
          {roles.map((_, index) => renderTab(index))}
          {roles.map((_, index) => renderBar(index))}
        </div>
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId(selectedIndex)}
          tabIndex={0}
          className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100"
        >
          {/* The selector already names the role: the title links its website instead */}
          <h3 className="m-0 text-2xl font-semibold leading-snug">
            {website ? (
              <a
                href={website.href}
                target="_blank"
                rel="noopener"
                className="underline decoration-neutral-300 underline-offset-4 hover:decoration-current dark:decoration-neutral-700"
              >
                {website.label}
                <span aria-hidden className="ml-1 text-neutral-400">
                  ↗
                </span>
              </a>
            ) : (
              company
            )}
          </h3>
          <p className="m-0 mt-1 text-neutral-500 dark:text-neutral-400">
            {summary}
            {via && ` · via ${via}`}
          </p>
          <p className="mt-5 mb-0 text-lg leading-relaxed text-neutral-700 dark:text-neutral-300">
            {description}
          </p>
          {highlights.length > 0 && (
            <ul className="pl-5 mt-4 mb-0 space-y-2 text-lg leading-relaxed list-disc text-neutral-700 marker:text-neutral-400 dark:text-neutral-300 dark:marker:text-neutral-600">
              {highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          )}
          {stack.length > 0 && (
            <ul aria-label="Stack" className="flex flex-wrap gap-2 mt-6">
              {stack.map((tech) => (
                <Tag key={tech}>{tech}</Tag>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};
