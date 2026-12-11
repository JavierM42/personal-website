// Prints the resume page to a PDF with headless Chrome. Needs the dev server
// running (the source page is development-only): npm run dev, then
//   npm run resume            public/javier-morales-resume.pdf, served by the site
//   npm run resume:personal   private/javier-morales-resume.pdf, with the email
//                             and phone from .env.local; gitignored, never served
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const isPersonal = process.argv.includes("--personal");
const base = process.argv.find((arg) => arg.startsWith("http"));
const url =
  (base ?? "http://localhost:3000/resume-source") +
  (isPersonal ? "?personal" : "");
const out = resolve(
  isPersonal
    ? "private/javier-morales-resume.pdf"
    : "public/javier-morales-resume.pdf",
);
mkdirSync(resolve(out, ".."), { recursive: true });

// The page fails without the personal details; check before printing an error page
const response = await fetch(url);
if (!response.ok)
  throw new Error(
    `${url} answered ${response.status}${isPersonal ? ": are RESUME_PERSONAL_EMAIL and RESUME_PHONE in .env.local?" : ""}`,
  );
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
