// Prints the resume page to a PDF with headless Chrome. Needs the dev server
// running (the source page is development-only): npm run dev, then
//   npm run resume            public/javier-morales-resume.pdf, served by the site
//   npm run resume:personal   private/javier-morales-resume.pdf, with the email
//                             and phone from .env.local; gitignored, never served
//   npm run resume:versions   private/<version>/javier-morales-resume.pdf: the
//                             public one and each in private/resume-versions.json.
//                             Add -- --personal for the email and phone too
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const FILE = "javier-morales-resume.pdf";
const isPersonal = process.argv.includes("--personal");
const base =
  process.argv.find((arg) => arg.startsWith("http")) ??
  "http://localhost:3000/resume-source";

/** What to print: a version's name (none for the public one), and where to */
const prints = process.argv.includes("--versions")
  ? [
      { out: `private/software-engineer/${FILE}` },
      ...Object.keys(
        JSON.parse(readFileSync("private/resume-versions.json", "utf8")),
      ).map((version) => ({ version, out: `private/${version}/${FILE}` })),
    ]
  : [{ out: `${isPersonal ? "private" : "public"}/${FILE}` }];

const chrome = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
if (!chrome) throw new Error("No Chrome found: set CHROME to its path");

for (const { version, out: path } of prints) {
  const url = new URL(base);
  if (isPersonal) url.searchParams.set("personal", "");
  if (version) url.searchParams.set("version", version);

  // The page fails without the personal details; check before printing an error page
  const response = await fetch(url);
  if (!response.ok)
    throw new Error(
      `${url} answered ${response.status}${isPersonal ? ": are RESUME_PERSONAL_EMAIL and RESUME_PHONE in .env.local?" : ""}`,
    );

  const out = resolve(path);
  mkdirSync(resolve(out, ".."), { recursive: true });
  execFileSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    "--virtual-time-budget=5000",
    `--print-to-pdf=${out}`,
    url.href,
  ]);
  console.log(`Wrote ${out}`);
}
