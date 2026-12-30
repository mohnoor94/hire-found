import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OPEN_ROLES_ENABLED } from "@/lib/flags";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { JobsPageClient } from "@/components/jobs/jobs-page-client";
import { JobsSkeletons } from "@/components/jobs/jobs-states";

export const metadata: Metadata = {
  title: "Find Your Seat - Open Roles | HireFound",
  description:
    "Curated leadership, tech, and hospitality career opportunities across Jordan and the GCC with HireFound.",
  openGraph: {
    title: "Find Your Seat - Open Roles | HireFound",
    description:
      "Curated leadership, tech, and hospitality career opportunities across Jordan and the GCC.",
    url: "https://mohnoor94.github.io/hire-found/jobs/",
    siteName: "HireFound",
    images: [
      {
        url: "https://mohnoor94.github.io/hire-found/assets/og-jobs.png",
        width: 1200,
        height: 630,
        alt: "HireFound - Curated Open Roles & Career Matching",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Find Your Seat - Open Roles | HireFound",
    description:
      "Curated leadership, tech, and hospitality career opportunities across Jordan and the GCC.",
    images: ["https://mohnoor94.github.io/hire-found/assets/og-jobs.png"],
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
