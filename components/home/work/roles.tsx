export type Role = {
  company: string;
  /** Shown linked as the title of the role's details, in place of the name */
  website?: { label: string; href: string };
  /** The consultancy I worked through, if any: its company name */
  via?: string;
  /** A consultancy: its roles are those with it as their via */
  isConsultancy?: boolean;
  summary: string;
  dates: string;
  /** A sentence or two: what the company or project is, and my part in it */
  description: string;
  /** Good things I did or milestones, as bullet points */
  highlights: string[];
  stack: string[];
};

/** Newest first */
export const roles: Role[] = [
  {
    company: "AirOps",
    website: { label: "airops.com", href: "https://www.airops.com" },
    summary: "Senior Software Engineer · $40M Series B",
    dates: "August 2024 – December 2026",
    description:
      "AirOps is a content engineering platform that helps brands win visibility in AI search. I joined as the second Frontend Engineer, shortly after the Series A.",
    highlights: [
      "Led the design system with the Design team: 50+ components used across three apps, through a full visual refresh and dark mode.",
      "Built the UI for an AI copilot that creates and edits workflows from chat, from the first prototype in October 2024 to a fully automatic mode, and helped shape its architecture.",
      "Built Brand Kit features end to end in React and Rails: drafts, version history and comparison, and AI-generated visual guidelines.",
      "Upgraded to Tailwind 4, led the move from SWR to React Query, and turned team conventions into lint rules.",
    ],
    stack: ["TypeScript", "React", "Ruby", "Rails"],
  },
  {
    company: "WyeWorks",
    website: { label: "wyeworks.com", href: "https://www.wyeworks.com" },
    isConsultancy: true,
    summary: "Staff Software Engineer",
    dates: "January 2019 – August 2024",
    description:
      "WyeWorks is a software consultancy based in Montevideo, Uruguay, that builds web products for companies around the world. Over five years there, I worked for many of its clients.",
    highlights: [
      "Worked on six client projects, from early-stage startups to an industry-leading pharmaceutical company.",
    ],
    stack: [],
  },
  {
    company: "AbbVie",
    website: { label: "abbvie.com", href: "https://www.abbvie.com" },
    via: "WyeWorks",
    summary: "Internal tools for a pharmaceutical leader",
    dates: "September 2023 – June 2024",
    description:
      "AbbVie is an industry-leading pharmaceutical company. I was hired to implement UX enhancements on their internal tools.",
    highlights: [
      "Moved filter and pagination state into the URLs, so complex queries can be shared with a link.",
    ],
    stack: ["TypeScript", "React"],
  },
  {
    company: "ClearSession",
    website: {
      label: "clearsessionhealth.com",
      href: "https://clearsessionhealth.com",
    },
    via: "WyeWorks",
    summary: "A health app focused on communication",
    dates: "November 2022 – August 2023",
    description:
      "ClearSession improves how patients and healthcare providers interact, focusing on data visualization and clear communication of outcomes. I joined in late 2022, about six months after development started.",
    highlights: [
      "Built interactive features with HTML canvas.",
      "Helped build a feature that records user actions so they can be replayed at a later time.",
    ],
    stack: ["TypeScript", "React", "Next.js", "Tailwind CSS"],
  },
  {
    company: "Prisma",
    website: { label: "joinprisma.com", href: "https://joinprisma.com" },
    via: "WyeWorks",
    summary: "An innovative online school",
    dates: "October 2020 – September 2022",
    description:
      "Prisma is an online school. We built its videoconferencing app with interactive lesson slides from scratch.",
    highlights: [
      "Shaped new features with the CEO, Product Manager and Lead Designer in weekly sessions.",
      "Built the UI library used throughout the Prisma ecosystem.",
      "Solved concurrent editing with CRDTs, plus screensharing and real-time updates.",
      "Sped up an expensive action in a video-heavy React app by 92%, avoiding unnecessary remounts.",
    ],
    stack: ["TypeScript", "React", "Next.js", "Tailwind CSS"],
  },
  {
    company: "Emeritus",
    website: { label: "emeritus.org", href: "https://emeritus.org" },
    via: "WyeWorks",
    summary: "An online education platform",
    dates: "May 2019 – October 2020",
    description:
      "Emeritus offers online courses from top universities, and needed a new system to manage course enrollments.",
    highlights: [
      "Built the new system in Ruby on Rails to replace the legacy application.",
      "Ran A/B experiments after launch to increase conversion rates and growth.",
      "Led a three-person task force that integrated a third-party referrals service, then migrated it to an in-house solution with no downtime.",
    ],
    stack: ["Ruby", "Rails"],
  },
  {
    company: "RetroAlly",
    website: { label: "retroally.com", href: "https://retroally.com" },
    via: "WyeWorks",
    summary: "A web app for remote retrospectives",
    dates: "April 2019 – September 2020",
    description:
      "RetroAlly lets agile teams run their retrospectives remotely. I helped build it.",
    highlights: [
      "Grew an internal company tool into a publicly available product.",
      "Worked closely with a UX expert to broaden my skills in that field.",
    ],
    stack: ["Vue", "Elixir", "Tailwind CSS"],
  },
  {
    company: "TheRealReal",
    website: { label: "therealreal.com", href: "https://www.therealreal.com" },
    via: "WyeWorks",
    summary: "A luxury consignment service",
    dates: "March 2019 – May 2019",
    description:
      "TheRealReal is a luxury consignment service, where I briefly worked as a Ruby on Rails developer.",
    highlights: [],
    stack: ["Ruby", "Rails"],
  },
];
