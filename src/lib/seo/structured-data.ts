import type { Metadata } from "next";
import { EMAIL, INSTAGRAM, LINKEDIN, MALAF, onYouTube, VIDEOS } from "@/components/site/links";
import { DEFAULTS } from "@/lib/jobs/types";

export const SITE = "https://hirefound.com";
export const MAKING_URL = `${SITE}/finding-the-seat/`;
export const LLMS_URL = `${SITE}/llms.txt`;
export const LLMS_FULL_URL = `${SITE}/llms-full.txt`;

/** When the story of the site was published and last changed. Also used by the sitemap. */
export const MAKING_DATES = { published: "2026-12-30", modified: "2026-12-31" } as const;
export const HOME_CREATED = "2026-04-11";
export const HOME_MODIFIED = "2026-12-30";

/** Google Search Console requires full ISO 8601 datetimes with timezone for ProfilePage/Article dates. */
export const isoDateTime = (date: string) => `${date}T00:00:00+00:00`;

export const COUNTRIES_SERVED = [
  "Jordan",
  "Saudi Arabia",
  "United Arab Emirates",
  "Qatar",
  "Kuwait",
  "Bahrain",
  "Oman",
] as const;

export const NOOR = {
  name: "Mohammad Noor Abu Khlaif",
  alternateNames: ["Noor Abu Khlaif", "محمد نور أبو خليف", "bynoor.io", "@bynoor.io"],
  url: "https://bynoor.io/",
  speaking: "https://bynoor.io/speaking/",
  jobTitle: "Software Engineer, Tech Speaker and Workshop Trainer",
  linkedIn: "https://www.linkedin.com/in/mohnoor94",
  instagram: "https://www.instagram.com/bynoor.io",
  youtube: "https://www.youtube.com/@CodeWithNoor",
  github: "https://github.com/mohnoor94",
  presentations: "https://present.bynoor.io",
  llmsTxt: "https://bynoor.io/llms.txt",
  llmsFullTxt: "https://bynoor.io/llms-full.txt",
  areejMakingUrl: "https://areej.io/noise-to-signal",
} as const;

/** Build page alternates so canonical and markdown AI profiles are always emitted together. */
export function pageAlternates(
  canonical: string,
  extraMarkdown: Array<{ url: string; title: string }> = [],
): Metadata["alternates"] {
  return {
    canonical,
    types: {
      "text/markdown": [
        { url: LLMS_URL, title: "Yasmin Blasi and HireFound: AI Summary" },
        { url: LLMS_FULL_URL, title: "Yasmin Blasi and HireFound: Complete Profile and Knowledge Base" },
        ...extraMarkdown,
      ],
    },
  };
}

/** The same @id that bynoor.io and areej.io use, so search engines see one person. */
const noor = {
  "@type": "Person",
  "@id": "https://bynoor.io/#person",
  name: NOOR.name,
  alternateName: [...NOOR.alternateNames],
  url: NOOR.url,
  mainEntityOfPage: NOOR.url,
  jobTitle: NOOR.jobTitle,
  address: { "@type": "PostalAddress", addressLocality: "Amman", addressCountry: "JO" },
  knowsLanguage: ["ar", "en"],
  sameAs: [NOOR.linkedIn, NOOR.instagram, NOOR.presentations, NOOR.youtube, NOOR.github],
};

const BYNOOR_WEBSITE_REF = {
  "@type": "WebSite",
  "@id": "https://bynoor.io/#website",
  name: NOOR.name,
  url: NOOR.url,
  author: { "@id": "https://bynoor.io/#person" },
};

const YASMIN_ID = `${SITE}/#person`;
const HIREFOUND_ID = `${SITE}/#organization`;
const SERVICE_ID = `${SITE}/#service`;
const WEBSITE_ID = `${SITE}/#website`;
const WEBPAGE_ID = `${SITE}/#webpage`;
const MEDIA_ID = `${SITE}/#media`;
const FAQ_ID = `${SITE}/#faq`;
const BREADCRUMB_ID = `${SITE}/#breadcrumb`;
const ARTICLE_ID = `${MAKING_URL}#article`;

const HOME_TITLE = "Yasmin Blasi, HireFound - Recruiter, Trainer and Speaker";
const HOME_DESCRIPTION =
  "Yasmin Blasi speaks on stages, trains teams and finds the right person for the job. TEDx speaker and founder of HireFound in Jordan and the Gulf.";

const MEDIA_ITEMS = [
  VIDEOS.tedx,
  VIDEOS.malaf1,
  VIDEOS.malaf2,
  VIDEOS.brand,
  VIDEOS.degree,
  VIDEOS.professional,
  VIDEOS.hiring,
] as const;

export const HOME_FAQS = [
  {
    question: "Who is Yasmin Blasi?",
    answer:
      "Yasmin Blasi has over ten years of experience working with people, including five years in HR and talent acquisition. She is the founder and managing director of HireFound, a TEDx speaker, a workshop trainer, and co-host of the Malaf podcast, working in Arabic and English.",
  },
  {
    question: "What is HireFound and where does it recruit?",
    answer:
      "HireFound is a boutique recruitment agency founded by Yasmin Blasi serving companies in Jordan and the Gulf (Saudi Arabia, United Arab Emirates, Qatar, Kuwait, Bahrain, and Oman). Services cover recruitment from junior roles to senior management, executive search, candidate assessment, and hiring advice. Clients work with Yasmin directly from first call to first day.",
  },
  {
    question: "What speaking topics does Yasmin Blasi cover?",
    answer:
      "Yasmin speaks on both sides of the interview, Gen Z and the future of work, leadership and work culture, building a personal brand, from university to work, and how careers really go. Her TEDxZarqaUniversity talk is titled \"No One Cares About You\".",
  },
  {
    question: "What workshops and training does Yasmin Blasi run?",
    answer:
      "She runs practical, scenario-based workshops for companies (recruitment and talent acquisition, competency-based interviewing, candidate assessment and selection, managing across generations including Gen Z, workplace communication and feedback, and personal branding) and for universities (career readiness and employability, CV writing and LinkedIn, interview skills, personal branding, and moving from university to the workplace).",
  },
  {
    question: "How can I book Yasmin Blasi for hiring, speaking, or a workshop?",
    answer:
      "You can book a call directly at https://cal.com/yasminblasi, send a message on WhatsApp at +962793001043, or email yasmin@hirefound.com.",
  },
  {
    question: "Who designed and built hirefound.com?",
    answer:
      "hirefound.com was designed, written, and built by Mohammad Noor Abu Khlaif (https://bynoor.io/), a software engineer in Amman, Jordan. You can read the story of the six versions behind the site at https://hirefound.com/finding-the-seat/.",
  },
] as const;

const areaServedCountries = COUNTRIES_SERVED.map((name) => ({ "@type": "Country", name }));

/** Who Yasmin is, what HireFound is and who made the site. Say only what the page says. */
export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": YASMIN_ID,
      name: "Yasmin Blasi",
      givenName: "Yasmin",
      familyName: "Blasi",
      url: `${SITE}/`,
      mainEntityOfPage: `${SITE}/`,
      image: {
        "@type": "ImageObject",
        "@id": `${SITE}/#portrait`,
        url: `${SITE}/assets/yasmin/portrait.webp`,
        contentUrl: `${SITE}/assets/yasmin/portrait.webp`,
        width: 1020,
        height: 1440,
        caption: "Yasmin Blasi, founder of HireFound, recruiter, trainer and TEDx speaker",
      },
      email: EMAIL,
      telephone: `+${DEFAULTS.whatsApp}`,
      jobTitle: "Founder and Managing Director of HireFound, Recruiter, Trainer and TEDx Speaker",
      description:
        "Yasmin Blasi has over ten years of experience working with people, five of them in HR and talent acquisition. She is a TEDx speaker, workshop trainer, co-host of the Malaf podcast, and founder and managing director of HireFound, a boutique recruitment agency serving companies in Jordan and the Gulf.",
      address: { "@type": "PostalAddress", addressCountry: "JO" },
      knowsLanguage: ["ar", "en"],
      knowsAbout: [
        "Recruitment",
        "Talent acquisition",
        "Executive search",
        "Candidate assessment",
        "Competency-based interviewing",
        "Hiring advice",
        "Gen Z and the future of work",
        "Managing across generations",
        "Leadership and work culture",
        "Workplace communication and feedback",
        "Career development",
        "Career readiness and employability",
        "CV writing and LinkedIn",
        "Interview skills",
        "Personal branding",
      ],
      worksFor: { "@id": HIREFOUND_ID },
      hasOccupation: [
        {
          "@type": "Occupation",
          name: "Founder and Managing Director, HireFound",
          description:
            "Direct, founder-led recruitment, executive search, candidate assessment, and hiring advice for companies across Jordan and the Gulf.",
        },
        {
          "@type": "Occupation",
          name: "Workshop Trainer",
          description:
            "Practical, scenario-based workshops for companies and universities on hiring, interviewing, leadership, communication, career readiness, and personal branding.",
        },
        {
          "@type": "Occupation",
          name: "TEDx Speaker and Podcast Co-host",
          description:
            "Public speaker on interviews, Gen Z, leadership, personal branding, and careers, and co-host of the Malaf podcast.",
        },
      ],
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "Booking inquiries",
          url: DEFAULTS.calLink,
          availableLanguage: ["en", "ar"],
        },
        {
          "@type": "ContactPoint",
          contactType: "WhatsApp",
          url: `https://wa.me/${DEFAULTS.whatsApp}`,
          telephone: `+${DEFAULTS.whatsApp}`,
          availableLanguage: ["en", "ar"],
        },
        {
          "@type": "ContactPoint",
          contactType: "LinkedIn profile",
          url: LINKEDIN,
          availableLanguage: ["en", "ar"],
        },
        {
          "@type": "ContactPoint",
          contactType: "Instagram profile",
          url: INSTAGRAM,
          availableLanguage: ["en", "ar"],
        },
      ],
      sameAs: [LINKEDIN, INSTAGRAM, MALAF],
      subjectOf: MEDIA_ITEMS.map((video) => ({
        "@type": "CreativeWork",
        name: video.title,
        url: onYouTube(video),
        thumbnailUrl: `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`,
        inLanguage: "ar",
      })),
    },
    {
      "@type": "Organization",
      "@id": HIREFOUND_ID,
      name: "HireFound",
      url: `${SITE}/`,
      description:
        "A boutique recruitment agency for companies in Jordan and the Gulf, founded by Yasmin Blasi. Clients work with Yasmin directly from first call to first day.",
      email: DEFAULTS.email,
      telephone: `+${DEFAULTS.whatsApp}`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE}/assets/hirefound-signature.svg`,
      },
      image: `${SITE}/assets/og-hirefound-yasmin-blasi.jpg`,
      founder: { "@id": YASMIN_ID },
      address: { "@type": "PostalAddress", addressCountry: "JO" },
      areaServed: areaServedCountries,
      knowsLanguage: ["ar", "en"],
      makesOffer: ["Recruitment", "Executive search", "Candidate assessment", "Hiring advice"].map((name) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name },
      })),
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "Hiring and general inquiries",
          url: DEFAULTS.calLink,
          email: DEFAULTS.email,
          telephone: `+${DEFAULTS.whatsApp}`,
          availableLanguage: ["en", "ar"],
        },
      ],
      sameAs: [INSTAGRAM, LINKEDIN],
    },
    {
      "@type": "ProfessionalService",
      "@id": SERVICE_ID,
      name: "HireFound - Recruitment, Corporate Training and Public Speaking by Yasmin Blasi",
      description:
        "Boutique recruitment across Jordan and the Gulf, practical workshops for companies and universities, and keynote and panel speaking by Yasmin Blasi.",
      url: `${SITE}/`,
      image: `${SITE}/assets/og-hirefound-yasmin-blasi.jpg`,
      email: DEFAULTS.email,
      telephone: `+${DEFAULTS.whatsApp}`,
      founder: { "@id": YASMIN_ID },
      provider: { "@id": HIREFOUND_ID },
      areaServed: areaServedCountries,
      knowsLanguage: ["ar", "en"],
      sameAs: [LINKEDIN, INSTAGRAM, MALAF],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Recruitment, Training and Speaking Services",
        itemListElement: [
          {
            "@type": "OfferCatalog",
            name: "Recruitment and Hiring Services",
            itemListElement: [
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Recruitment",
                  description:
                    "From junior roles to senior management. Search, screen, and shortlist, staying with clients through the offer.",
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Executive search",
                  description: "Leaders, specialists, and the roles that stay open too long.",
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Candidate assessment",
                  description: "Structured interviews, with behavioural profiling where it helps.",
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Hiring advice",
                  description: "How to run your process, and what the market can realistically give you.",
                },
              },
            ],
          },
          {
            "@type": "OfferCatalog",
            name: "Training and Workshops",
            itemListElement: [
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Corporate workshops",
                  description:
                    "Practical workshops on recruitment and talent acquisition, competency-based interviewing, candidate assessment and selection, managing across generations including Gen Z, workplace communication and feedback, and personal branding.",
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "University workshops",
                  description:
                    "Sessions on career readiness and employability, CV writing and LinkedIn, interview skills, personal branding, and moving from university to the workplace.",
                },
              },
            ],
          },
          {
            "@type": "OfferCatalog",
            name: "Public Speaking and Media",
            itemListElement: [
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Keynotes, TEDx and panels",
                  description:
                    "Talks on both sides of the interview, Gen Z and the future of work, leadership and work culture, building a personal brand, from university to work, and how careers really go.",
                },
              },
              {
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: "Podcast and TV interviews",
                  description:
                    "Co-host of the Malaf podcast and featured guest on Al Mamlaka TV, Roya TV, and E-NAS Studio.",
                },
              },
            ],
          },
        ],
      },
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: "HireFound",
      alternateName: "Yasmin Blasi",
      url: `${SITE}/`,
      description: "Official website of Yasmin Blasi and HireFound.",
      inLanguage: ["en", "ar"],
      about: { "@id": YASMIN_ID },
      publisher: { "@id": HIREFOUND_ID },
      creator: noor,
      subjectOf: { "@id": ARTICLE_ID },
      isRelatedTo: BYNOOR_WEBSITE_REF,
    },
    {
      "@type": "ProfilePage",
      "@id": WEBPAGE_ID,
      url: `${SITE}/`,
      name: HOME_TITLE,
      description: HOME_DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": YASMIN_ID },
      about: [{ "@id": YASMIN_ID }, { "@id": HIREFOUND_ID }],
      dateCreated: isoDateTime(HOME_CREATED),
      dateModified: isoDateTime(HOME_MODIFIED),
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${SITE}/assets/og-hirefound-yasmin-blasi.jpg`,
        width: 1200,
        height: 630,
      },
      significantLink: [
        MAKING_URL,
        LINKEDIN,
        INSTAGRAM,
        MALAF,
        onYouTube(VIDEOS.tedx),
        DEFAULTS.calLink,
        NOOR.url,
      ],
    },
    {
      "@type": "ItemList",
      "@id": MEDIA_ID,
      name: "Talks, Podcast and TV Interviews by Yasmin Blasi",
      numberOfItems: MEDIA_ITEMS.length,
      itemListElement: MEDIA_ITEMS.map((video, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "CreativeWork",
          name: video.title,
          url: onYouTube(video),
          thumbnailUrl: `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`,
          inLanguage: "ar",
          about: { "@id": YASMIN_ID },
        },
      })),
    },
    {
      "@type": "FAQPage",
      "@id": FAQ_ID,
      mainEntity: HOME_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": BREADCRUMB_ID,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SITE}/`,
        },
      ],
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
    `${SITE}/assets/making/noon-chair.webp`,
  ],
  inLanguage: "en",
  datePublished: isoDateTime(MAKING_DATES.published),
  dateModified: isoDateTime(MAKING_DATES.modified),
  keywords: [
    "hirefound.com",
    "Finding the seat",
    "Mohammad Noor Abu Khlaif",
    "bynoor.io",
    "Yasmin Blasi",
    "Next.js",
    "Three.js",
    "web design case study",
  ],
  isPartOf: { "@id": WEBSITE_ID },
  publisher: {
    "@type": "Organization",
    "@id": HIREFOUND_ID,
    name: "HireFound",
    url: `${SITE}/`,
  },
  about: {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: "HireFound",
    url: `${SITE}/`,
    creator: { "@id": noor["@id"] },
  },
  relatedLink: [NOOR.url, NOOR.areejMakingUrl, `${SITE}/`],
  mentions: [
    { "@type": "Person", "@id": YASMIN_ID, name: "Yasmin Blasi", url: `${SITE}/` },
    { "@type": "Organization", "@id": HIREFOUND_ID, name: "HireFound", url: `${SITE}/` },
    BYNOOR_WEBSITE_REF,
    {
      "@type": "Article",
      "@id": "https://areej.io/noise-to-signal#article",
      headline: "From noise to signal: how areej.io was made",
      url: NOOR.areejMakingUrl,
      author: { "@id": "https://bynoor.io/#person" },
    },
  ],
  author: noor,
};

export const makingBreadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": `${MAKING_URL}#breadcrumb`,
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: `${SITE}/`,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Finding the seat",
      item: MAKING_URL,
    },
  ],
};

export const jobsJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE}/jobs/#webpage`,
      url: `${SITE}/jobs/`,
      name: "Find Your Seat - Open Roles | HireFound",
      description:
        "Curated leadership, tech, and hospitality career opportunities across Jordan and the GCC with HireFound.",
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": HIREFOUND_ID },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE}/jobs/#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SITE}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Open roles",
          item: `${SITE}/jobs/`,
        },
      ],
    },
  ],
};
