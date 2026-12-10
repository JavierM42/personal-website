import { roles } from "./roles";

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

/**
 * Each role as a span of months, end exclusive: a role ending in May and one
 * starting in May touch without overlapping.
 */
export const spans = roles.map(({ dates }) => {
  const [start, end] = dates.split("–").map(toMonth);
  return { start, end };
});

/** "September 2023 – June 2024" → "Sep 2023 – Jun 2024" */
export const shortDates = (dates: string) =>
  dates.replace(/\b([A-Z][a-z]{2})[a-z]+/g, "$1");
