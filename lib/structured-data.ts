import { site, skills, type Project } from "@/lib/content";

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
