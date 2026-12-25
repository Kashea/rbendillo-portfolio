import { site, skills, type Project } from "@/lib/content";
import type { Build } from "@/lib/builds";

// One person, described once. Other pages point to it by @id.
const personId = `${site.url}/#person`;

const person = {
  "@type": "Person",
  "@id": personId,
  name: site.name,
  jobTitle: site.role,
  url: site.url,
  email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressRegion: "Bataan", addressCountry: "PH" },
  knowsAbout: skills.flatMap((g) => g.items).slice(0, 20),
};

export const personLd = { "@context": "https://schema.org", ...person };

export const resumeLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${site.url}/resume`,
  mainEntity: person,
};

export const caseStudyLd = (p: Project) => ({
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: p.title,
  description: p.summary,
  url: `${site.url}/work/${p.slug}`,
  keywords: p.stack.join(", "),
  creator: { "@type": "Person", "@id": personId, name: site.name, url: site.url },
});

const author = { "@type": "Person", "@id": personId, name: site.name, url: site.url };

export const buildsLd = (description: string, list: Build[]) => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Daily AI builds",
  description,
  url: `${site.url}/builds`,
  author,
  hasPart: list.map((b) => ({ "@type": "CreativeWork", name: b.title, url: `${site.url}/builds/${b.slug}` })),
});

export const buildLd = (b: Build) => ({
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: b.title,
  description: b.summary,
  url: `${site.url}/builds/${b.slug}`,
  dateCreated: b.date,
  keywords: b.stack.join(", "),
  creator: author,
});

export const webPageLd = (path: string, name: string, description: string) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  name,
  description,
  url: `${site.url}${path}`,
  author,
});
