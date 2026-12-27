import { About } from "@/components/site/home/about";
import { FloorPlan } from "@/components/site/home/floor-plan";
import { Hero } from "@/components/site/home/hero";
import { Hiring } from "@/components/site/home/hiring";
import { Speaking } from "@/components/site/home/speaking";
import { Training } from "@/components/site/home/training";
import { YourSeat } from "@/components/site/home/your-seat";
import { Room } from "@/components/site/room/room";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";

export default function HomePage() {
  return (
    <>
      <a href="#hero" className="skip-link">
        Skip to content
      </a>
      <SiteNav />
      <Room />
      <main>
        <Hero />
        <Speaking />
        <Training />
        <Hiring />
        <About />
        <YourSeat />
      </main>
      <FloorPlan />
      <SiteFooter />
    </>
  );
}
