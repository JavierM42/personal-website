// Prints the resume page to public/javier-morales-resume.pdf with headless Chrome.
// Needs the dev server running (the source page is development-only):
// npm run dev, then npm run resume [url]
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const url = process.argv[2] ?? "http://localhost:3000/resume-source";
const out = resolve("public/javier-morales-resume.pdf");
const chrome = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
if (!chrome) throw new Error("No Chrome found: set CHROME to its path");

execFileSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--no-pdf-header-footer",
  "--virtual-time-budget=5000",
  `--print-to-pdf=${out}`,
  url,
]);
console.log(`Wrote ${out}`);
