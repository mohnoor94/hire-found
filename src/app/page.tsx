import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { LiveVacancies } from "@/components/site/live-vacancies";
import { Hero } from "@/components/site/sections/Hero";
import { Story } from "@/components/site/sections/Story";
import { Listen } from "@/components/site/sections/Listen";
import { YourTurn } from "@/components/site/sections/YourTurn";
import { Together } from "@/components/site/sections/Together";
import { Trust } from "@/components/site/sections/Trust";

/** Yasmin, in her own words: how she started, where to hear her, work together. */
export default function HomePage() {
  return (
    <>
      <a href="#story" className="skip-link">
        Skip to content
      </a>
      <SiteNav />
      <main>
        <Hero />
        <Story />
        <Listen />
        <YourTurn />
        <Together />
        <Trust />
        <LiveVacancies />
      </main>
      <SiteFooter />
    </>
  );
}
