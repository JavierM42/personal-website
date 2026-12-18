import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { shortDates } from "../../components/home/work/dates";
import { Role, roles } from "../../components/home/work/roles";
import { site } from "../../lib/site";
import "./resume.css";

export const metadata: Metadata = {
  title: "Resume",
  robots: { index: false },
};

/*
 * The resume, from the same data as the site: the page the PDF is printed
 * from (npm run resume, see scripts/resume-pdf.mjs). Only in development:
 * the site serves the PDF itself, at /resume.
 */

const consultancy = roles.find((role) => role.isConsultancy);
/** The site has these too; the resume has to fit on a page */
const ONLY_ON_SITE = [
  "Worked closely with a UX expert to broaden my skills in that field.",
];
/** Clients with something to tell: the others are only on the site */
const clients = roles
  .filter(
    (role) => role.via === consultancy?.company && role.highlights.length > 0,
  )
  .map((role) => ({
    ...role,
    highlights: role.highlights.filter((item) => !ONLY_ON_SITE.includes(item)),
  }));
const ownRoles = roles.filter((role) => !role.via && !role.isConsultancy);

/** What the roles used, grouped */
const SKILLS = [
  [
    "Frontend",
    "TypeScript, JavaScript, React, Next.js, Vue, HTML, CSS, Tailwind CSS, HTML canvas",
  ],
  ["Backend", "Ruby, Ruby on Rails, Elixir"],
  [
    "Expertise",
    "Design systems, AI product features, real-time collaboration, A/B testing, UX",
  ],
];

const strip = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/**
 * A role's stack, trimmed for the resume: no Tailwind CSS, and no React
 * where Next.js already says it
 */
const resumeStack = ({ stack }: Role) =>
  stack.filter(
    (tech) =>
      tech !== "Tailwind CSS" &&
      !(tech === "React" && stack.includes("Next.js")),
  );

/** A role's name and what it was, its stack, and when */
const RoleHeading = ({
  role,
  title,
  level,
}: {
  role: Role;
  title: string;
  level: "h3" | "h4";
}) => {
  const Heading = level;
  return (
    <div className="resume-role-heading">
      <Heading>
        {role.company} <span className="resume-muted">· {title}</span>
      </Heading>
      <span className="resume-meta">
        {resumeStack(role).length > 0 && (
          <span className="resume-stack">{resumeStack(role).join(" · ")}</span>
        )}
        <span className="resume-dates">{shortDates(role.dates)}</span>
      </span>
    </div>
  );
};

const Highlights = ({ items }: { items: string[] }) =>
  items.length > 0 && (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );

type Version = {
  title: string;
  summary: string;
  /**
   * Bullets to use in place of a company's, by its name: reordered, reworded
   * or left out for the kind of role. The others keep the site's.
   */
  highlights?: Record<string, string[]>;
};

/** The one on the site, for any kind of role */
const PUBLIC_VERSION: Version = {
  title: site.jobTitle,
  summary:
    "Software engineer with over seven years of experience building products for US companies, strongest on the frontend. I care about great user experiences and the systems behind them: design systems, healthy code patterns and AI features that people actually enjoy using.",
};

/**
 * Versions for specific kinds of roles, by name, from
 * private/resume-versions.json (never committed)
 */
const privateVersion = (name: string): Version => {
  const versions: Record<string, Version> = JSON.parse(
    readFileSync(join(process.cwd(), "private/resume-versions.json"), "utf8"),
  );
  if (!versions[name])
    throw new Error(`No "${name}" in private/resume-versions.json`);
  // A misspelled company would quietly keep its usual bullets
  for (const company of Object.keys(versions[name].highlights ?? {}))
    if (!roles.some((role) => role.company === company))
      throw new Error(`No role at "${company}", in the "${name}" version`);
  return versions[name];
};

/**
 * The personal version's contact details, from .env.local (never committed):
 * RESUME_PERSONAL_EMAIL and RESUME_PHONE
 */
const personalContact = () => {
  const email = process.env.RESUME_PERSONAL_EMAIL;
  const phone = process.env.RESUME_PHONE;
  if (!email || !phone)
    throw new Error(
      "The personal resume needs RESUME_PERSONAL_EMAIL and RESUME_PHONE in .env.local",
    );
  return { email, phone };
};

export default async function Resume({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  // ?personal: with my own email and phone, for sending directly (npm run
  // resume:personal); the site's version has the public address only
  const params = await searchParams;
  const personal = params.personal !== undefined ? personalContact() : null;
  // ?version=name: one of the private ones (npm run resume:versions)
  const version =
    typeof params.version === "string"
      ? privateVersion(params.version)
      : PUBLIC_VERSION;
  const email = personal?.email ?? site.email;
  return (
    <div className="resume-screen">
      <article className="resume">
        <header className="resume-header">
          <div>
            <h1>{site.name}</h1>
            <p className="resume-title">{version.title}</p>
          </div>
          <ul className="resume-contact">
            <li>
              {site.location} · {site.timeZone}
            </li>
            <li>
              <a href={`mailto:${email}`}>{email}</a>
              {personal && (
                <>
                  {" · "}
                  <a href={`tel:${personal.phone.replace(/[^+\d]/g, "")}`}>
                    {personal.phone}
                  </a>
                </>
              )}
            </li>
            <li>
              <a href={site.url}>{strip(site.url)}</a>
              {" · "}
              <a href={site.github}>{strip(site.github)}</a>
            </li>
            <li>
              <a href={site.linkedin}>{strip(site.linkedin)}</a>
            </li>
          </ul>
        </header>

        <section>
          <p className="resume-summary">
            {version.summary}
          </p>
        </section>

        <section>
          <h2>Experience</h2>
          {ownRoles.map((role) => (
            <div key={role.company} className="resume-role">
              <RoleHeading
                role={role}
                // Its funding first: "$40M Series B · Senior Software Engineer"
                title={role.summary.split(" · ").reverse().join(" · ")}
                level="h3"
              />
              <p className="resume-description">{role.description}</p>
              <Highlights
                items={version.highlights?.[role.company] ?? role.highlights}
              />
            </div>
          ))}

          {consultancy && (
            <div className="resume-role">
              <RoleHeading
                role={consultancy}
                title={consultancy.summary}
                level="h3"
              />
              <p className="resume-description">
                A software consultancy in Montevideo building web products for
                companies around the world: six client projects, from
                early-stage startups to an industry-leading pharmaceutical
                company.
              </p>
              {clients.map((client) => (
                <div key={client.company} className="resume-client">
                  <RoleHeading
                    role={client}
                    title={client.summary}
                    level="h4"
                  />
                  <Highlights
                    items={
                      version.highlights?.[client.company] ?? client.highlights
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2>Education</h2>
          <div className="resume-role-heading">
            <h3>
              Universidad de la República{" "}
              <span className="resume-muted">
                · Engineering Degree in Computer Science
              </span>
            </h3>
            <span className="resume-dates">2014 – 2019</span>
          </div>
        </section>

        <section>
          <h2>Skills</h2>
          <dl className="resume-skills">
            {SKILLS.map(([name, list]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{list}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>
    </div>
  );
}
