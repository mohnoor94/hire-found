import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { LiveVacancies } from "@/components/site/live-vacancies";
import { Hero } from "@/components/site/sections/Hero";
import { Speaking } from "@/components/site/sections/Speaking";
import { Training } from "@/components/site/sections/Training";
import { Story } from "@/components/site/sections/Story";
import { Hiring } from "@/components/site/sections/Hiring";
import { Trust } from "@/components/site/sections/Trust";

/** What Yasmin does, in order: speaking, training, her story, then hiring. */
export default function HomePage() {
  return (
    <>
      <a href="#speaking" className="skip-link">
        Skip to content
      </a>
      <SiteNav />
      <main>
        <Hero />
        <Speaking />
        <Training />
        <Story />
        <Trust />
        <Hiring />
        <LiveVacancies />
      </main>
      <SiteFooter />
    </>
  );
}
