import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OPEN_ROLES_ENABLED } from "@/lib/flags";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { JobsPageClient } from "@/components/jobs/jobs-page-client";
import { JobsSkeletons } from "@/components/jobs/jobs-states";
import "./jobs.css";

export const metadata: Metadata = {
  title: "Find Your Seat - Open Roles | HireFound",
  description:
    "Curated leadership, tech, and hospitality career opportunities across Jordan and the GCC with HireFound.",
  alternates: { canonical: "https://hirefound.com/jobs/" },
  openGraph: {
    title: "Find Your Seat - Open Roles | HireFound",
    description:
      "Curated leadership, tech, and hospitality career opportunities across Jordan and the GCC.",
    url: "https://hirefound.com/jobs/",
    siteName: "HireFound",
    images: [
      {
        url: "https://hirefound.com/assets/og-roles.jpg",
        width: 1200,
        height: 630,
        alt: "Find your seat: open roles in Jordan and the Gulf, with a yellow armchair and Yasmin Blasi of HireFound",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Find Your Seat - Open Roles | HireFound",
    description:
      "Curated leadership, tech, and hospitality career opportunities across Jordan and the GCC.",
    images: ["https://hirefound.com/assets/og-roles.jpg"],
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
