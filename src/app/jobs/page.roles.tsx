import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OPEN_ROLES_ENABLED } from "@/lib/flags";
import { JsonLd } from "@/components/json-ld";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { JobsPageClient } from "@/components/jobs/jobs-page-client";
import { JobsSkeletons } from "@/components/jobs/jobs-states";
import { jobsJsonLd, pageAlternates, SITE } from "@/lib/seo/structured-data";
import "./jobs.css";

const JOBS_OG_IMAGE_URL = `${SITE}/assets/og-roles.jpg`;
const JOBS_OG_IMAGE_ALT =
  "Find your seat: open roles in Jordan and the Gulf, with a yellow armchair and Yasmin Blasi of HireFound";

export const metadata: Metadata = {
  title: "Find Your Seat - Open Roles | HireFound",
  description:
    "Curated leadership, tech, and hospitality career opportunities across Jordan and the GCC with HireFound.",
  alternates: pageAlternates(`${SITE}/jobs/`),
  openGraph: {
    title: "Find Your Seat - Open Roles | HireFound",
    description:
      "Curated leadership, tech, and hospitality career opportunities across Jordan and the GCC.",
    url: `${SITE}/jobs/`,
    siteName: "HireFound",
    locale: "en_US",
    images: [
      {
        url: JOBS_OG_IMAGE_URL,
        secureUrl: JOBS_OG_IMAGE_URL,
        type: "image/jpeg",
        width: 1200,
        height: 630,
        alt: JOBS_OG_IMAGE_ALT,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Find Your Seat - Open Roles | HireFound",
    description:
      "Curated leadership, tech, and hospitality career opportunities across Jordan and the GCC.",
    images: [{ url: JOBS_OG_IMAGE_URL, alt: JOBS_OG_IMAGE_ALT }],
  },
};

function JobsFallback() {
  return (
    <section
      className="bg-warm px-[var(--edge)] pt-[calc(var(--site-nav-offset)+2rem)] pb-16"
      aria-label="Job listings"
    >
      <div className="site-width">
        <JobsSkeletons count={4} />
      </div>
    </section>
  );
}

export default function JobsPage() {
  if (!OPEN_ROLES_ENABLED) {
    notFound();
  }

  return (
    <>
      <JsonLd data={jobsJsonLd} />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteNav />
      <main id="main-content" className="page-transition-enter">
        <Suspense fallback={<JobsFallback />}>
          <JobsPageClient />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
