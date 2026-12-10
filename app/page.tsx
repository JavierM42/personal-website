import { site } from "../lib/site";
import HomePage from "./HomePage";

/** Who the site is about, for search engines (schema.org) */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.jobTitle,
  description: site.description,
  url: site.url,
  image: `${site.url}/javi.jpg`,
  email: `mailto:${site.email}`,
  sameAs: [site.github, site.linkedin],
  knowsAbout: [
    "Frontend development",
    "React",
    "TypeScript",
    "CSS",
    "Design systems",
    "Ruby on Rails",
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        // Escaped so the data can't close the script tag
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
      <HomePage />
    </>
  );
}
