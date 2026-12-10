import classNames from "classnames";
import { FC, KeyboardEvent, useId, useRef, useState } from "react";
import { Section } from "../Section";
import { shortDates, spans } from "./dates";
import { RocketJourney } from "./RocketJourney";
import { roles } from "./roles";

/** Where the details open in a sheet instead (Tailwind's md breakpoint) */
const SMALL_SCREEN = "(max-width: 47.99rem)";

const Tag: FC<{ children: string }> = ({ children }) => (
  <li className="px-2.5 py-0.5 text-sm rounded-full bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
    {children}
  </li>
);

/** Timeline scale */
const PX_PER_MONTH = 6;
/** Room for a label (name and dates) before the next one */
const LABEL_HEIGHT = 44;
/** A consultancy's line, on the left of its roles' lanes */
const BAND_LINE_WIDTH = 3;
const BAND_LINE_GAP = 3;
/** A role of its own (not through a consultancy) */
const OWN_BAR_WIDTH = 10;
/**
 * A consultancy's roles: its line, the gap and a role's bar add up to the
 * width of a role of its own.
 */
const LANE_WIDTH = OWN_BAR_WIDTH - BAND_LINE_WIDTH - BAND_LINE_GAP;
/** Between a consultancy's roles that ran side by side */
const LANE_GAP = BAND_LINE_GAP;
/** A consultancy's line sticks up past its roles by this much, for its heading */
const BAND_HEADER = LABEL_HEIGHT;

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

/**
 * The blueprint theme's scale ruler: a tick at each new year, skipping ones
 * that would crowd the previous tick (where empty stretches are squeezed).
 */
const MIN_TICK_GAP = 16;
const yearTicks = (() => {
  const ticks: { year: number; y: number }[] = [];
  const firstYear = Math.floor(timelineStart / 12) + 1;
  const lastYear = Math.floor((timelineEnd - 1) / 12);
  for (let year = lastYear; year >= firstYear; year--) {
    const y = toY(year * 12);
    const previous = ticks.at(-1);
    if (!previous || y - previous.y >= MIN_TICK_GAP) ticks.push({ year, y });
  }
  return ticks;
})();

/** "1Y 5M": how long a role lasted, for the blueprint's dimension line */
const duration = (index: number) => {
  const months = spans[index].end - spans[index].start;
  return [
    Math.floor(months / 12) && `${Math.floor(months / 12)}Y`,
    months % 12 && `${months % 12}M`,
  ]
    .filter(Boolean)
    .join(" ");
};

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

  /**
   * Picking a role on the timeline. Stacked on a phone, the details are
   * below the timeline, maybe off screen: they're brought up to be read.
   */
  /**
   * Picking a role. On a phone the details don't fit beside the timeline,
   * and below it they're out of sight: they open in a sheet over it.
   */
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pick = (index: number) => {
    setSelectedIndex(index);
    if (window.matchMedia(SMALL_SCREEN).matches) dialogRef.current?.showModal();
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
        onClick={() => pick(index)}
        {...hoverProps(index)}
        // The blueprint theme hatches the bars that aren't selected
        data-selected={isSelected || undefined}
        className={classNames(
          "timeline-bar absolute cursor-pointer transition-colors",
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
        onClick={() => pick(index)}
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
              "timeline-company leading-snug transition-colors",
              role.via ? "font-medium" : "text-lg font-semibold tracking-tight",
              isSelected
                ? "text-neutral-900 dark:text-neutral-100"
                : isHovered
                  ? "text-neutral-800 dark:text-neutral-200"
                  : "text-neutral-500 dark:text-neutral-400",
            )}
          >
            {role.company}
          </span>
          <span className="font-mono text-xs leading-snug text-neutral-500 whitespace-nowrap">
            {shortDates(role.dates)}
          </span>
        </span>
      </button>
    );
  };

  const { company, website, via, summary, description, highlights, stack } =
    roles[selectedIndex];

  const details = (headingId?: string) => (
    <>
      {/* The selector already names the role: the title links its website instead */}
      <h3
        id={headingId}
        className="m-0 text-2xl font-semibold tracking-tight leading-snug"
      >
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
    </>
  );

  return (
    <Section id="work-experience" heading="Work experience">
      <RocketJourney
        selectedIndex={selectedIndex}
        onSelect={setSelectedIndex}
        onPick={pick}
        idPrefix={`${id}-journey`}
        panelId={panelId}
      />
      <div className="text-panel timeline-grid journey-card grid gap-10 md:grid-cols-[15rem_1fr]">
        <div
          role="tablist"
          aria-label="Roles"
          aria-orientation="vertical"
          onKeyDown={onKeyDown}
          className="timeline-drawing relative"
          style={{ height: timelineHeight }}
        >
          {roles.map((_, index) => renderTab(index))}
          {roles.map((_, index) => renderBar(index))}
          {/* Only the blueprint theme shows these drafting marks */}
          <div
            aria-hidden
            className="blueprint-only absolute top-0 right-[calc(100%+2.75rem)] h-full w-10 border-r border-neutral-500 pointer-events-none font-mono text-[0.625rem] text-neutral-500"
          >
            {yearTicks.map(({ year, y }) => (
              <span
                key={year}
                className="absolute right-0 flex items-center gap-1 -translate-y-1/2"
                style={{ top: y }}
              >
                {year}
                <span className="w-2 h-px bg-current" />
              </span>
            ))}
          </div>
          <div
            aria-hidden
            className="blueprint-only dimension-line absolute right-[calc(100%+1.625rem)] w-px bg-neutral-700 pointer-events-none transition-[top,height] duration-300 dark:bg-neutral-200"
            style={{
              top: bars[selectedIndex].top,
              height: bars[selectedIndex].height,
            }}
          >
            <span className="absolute top-1/2 left-1.5 -translate-y-1/2 font-mono text-[0.625rem] tracking-wider whitespace-nowrap text-neutral-700 [writing-mode:vertical-rl] dark:text-neutral-200">
              {duration(selectedIndex)}
            </span>
          </div>
        </div>
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId(selectedIndex)}
          tabIndex={0}
          key={selectedIndex}
          className="journey-details max-md:hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100"
        >
          {details()}
        </div>
      </div>
      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-sheet-heading`}
        // A tap on the backdrop, outside the sheet's content, closes it
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="journey-sheet md:hidden"
      >
        <div className="relative px-6 pt-8 pb-10">
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
            className="journey-sheet-close absolute top-3 right-3 flex items-center justify-center w-9 h-9 rounded-full text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <p className="m-0 mb-1 font-mono text-xs text-neutral-500">
            {company} · {shortDates(roles[selectedIndex].dates)}
          </p>
          {details(`${id}-sheet-heading`)}
        </div>
      </dialog>
    </Section>
  );
};
