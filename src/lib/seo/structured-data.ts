import { EMAIL, INSTAGRAM, LINKEDIN, onYouTube, VIDEOS } from "@/components/site/links";

export const SITE = "https://hirefound.com";
export const MAKING_URL = `${SITE}/finding-the-seat/`;

/** When the story of the site was published and last changed. Also used by the sitemap. */
export const MAKING_DATES = { published: "2026-12-30", modified: "2026-12-30" } as const;
export const HOME_MODIFIED = "2026-12-30";

export const NOOR = {
  name: "Mohammad Noor Abu Khlaif",
  url: "https://bynoor.io/",
  linkedIn: "https://www.linkedin.com/in/mohnoor94",
  instagram: "https://www.instagram.com/bynoor.io",
} as const;

/** The same @id that bynoor.io and areej.io use, so search engines see one person. */
const noor = {
  "@type": "Person",
  "@id": "https://bynoor.io/#person",
  name: NOOR.name,
  url: NOOR.url,
  sameAs: [NOOR.linkedIn, NOOR.instagram],
};

const YASMIN_ID = `${SITE}/#person`;
const HIREFOUND_ID = `${SITE}/#organization`;
const WEBSITE_ID = `${SITE}/#website`;
const ARTICLE_ID = `${MAKING_URL}#article`;

/** Who Yasmin is, what HireFound is and who made the site. Say only what the page says. */
export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": YASMIN_ID,
      name: "Yasmin Blasi",
      url: `${SITE}/`,
      image: `${SITE}/assets/yasmin/portrait.webp`,
      jobTitle: "Founder and Managing Director of HireFound, trainer and speaker",
      description:
        "Yasmin Blasi is a TEDx speaker, workshop trainer and recruiter in Jordan, and the founder of the recruitment agency HireFound.",
      knowsLanguage: ["ar", "en"],
      knowsAbout: [
        "Recruitment",
        "Executive search",
        "Candidate assessment",
        "Competency-based interviewing",
        "Gen Z and the future of work",
        "Leadership and work culture",
        "Career development",
        "Career readiness",
        "Personal branding",
      ],
      worksFor: { "@id": HIREFOUND_ID },
      sameAs: [LINKEDIN],
      subjectOf: Object.values(VIDEOS).map((video) => ({
        "@type": "CreativeWork",
        name: video.title,
        url: onYouTube(video),
      })),
    },
    {
      "@type": "Organization",
      "@id": HIREFOUND_ID,
      name: "HireFound",
      url: `${SITE}/`,
      description: "A boutique recruitment agency for companies in Jordan and the Gulf, founded by Yasmin Blasi.",
      email: EMAIL.replace("mailto:", ""),
      founder: { "@id": YASMIN_ID },
      areaServed: ["Jordan", "Saudi Arabia", "United Arab Emirates", "Qatar", "Kuwait", "Bahrain", "Oman"].map(
        (name) => ({ "@type": "Country", name }),
      ),
      makesOffer: ["Recruitment", "Executive search", "Candidate assessment", "Hiring advice"].map((name) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name },
      })),
      sameAs: [INSTAGRAM],
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: "HireFound",
      alternateName: "Yasmin Blasi",
      url: `${SITE}/`,
      inLanguage: "en",
      about: { "@id": YASMIN_ID },
      publisher: { "@id": HIREFOUND_ID },
      creator: noor,
      subjectOf: { "@id": ARTICLE_ID },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE}/#webpage`,
      url: `${SITE}/`,
      name: "Yasmin Blasi - Speaker, Trainer and Founder of HireFound",
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": YASMIN_ID },
      dateModified: HOME_MODIFIED,
    },
  ],
};

export const makingJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": ARTICLE_ID,
  headline: "Finding the seat: how hirefound.com was made",
  description:
    "How Mohammad Noor Abu Khlaif designed and built hirefound.com for Yasmin Blasi: six real versions, and the chair that was in the photo all along.",
  url: MAKING_URL,
  mainEntityOfPage: MAKING_URL,
  image: [
    `${SITE}/assets/og-finding-the-seat.jpg`,
    `${SITE}/assets/making/6-take-a-seat.webp`,
    `${SITE}/assets/making/stage.webp`,
  ],
  inLanguage: "en",
  datePublished: MAKING_DATES.published,
  dateModified: MAKING_DATES.modified,
  isPartOf: { "@id": WEBSITE_ID },
  about: { "@type": "WebSite", "@id": WEBSITE_ID, name: "HireFound", url: `${SITE}/`, creator: { "@id": noor["@id"] } },
  mentions: [
    { "@type": "Person", "@id": YASMIN_ID, name: "Yasmin Blasi", url: `${SITE}/` },
    { "@type": "Organization", "@id": HIREFOUND_ID, name: "HireFound", url: `${SITE}/` },
  ],
  author: noor,
};
