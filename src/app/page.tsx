import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { About } from "@/components/site/home/about";
import { Hero } from "@/components/site/home/hero";
import { Hiring } from "@/components/site/home/hiring";
import { Speaking } from "@/components/site/home/speaking";
import { Training } from "@/components/site/home/training";
import { YourSeat } from "@/components/site/home/your-seat";
import { Room } from "@/components/site/room/room";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";
import { homeJsonLd, pageAlternates, SITE } from "@/lib/seo/structured-data";

export const metadata: Metadata = {
  alternates: pageAlternates(`${SITE}/`),
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={homeJsonLd} />
      <a href="#hero" className="skip-link">
        Skip to content
      </a>
      <SiteNav />
      {/* The room is stuck to the screen inside this, and leaves with its last words. */}
      <div className="house">
        <Room />
        <main>
          <Hero />
          <Speaking />
          <Training />
          <Hiring />
          <About />
          <YourSeat />
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
