"use client";

import { LINKEDIN } from "@/components/site/links";
import { Words } from "@/components/site/words";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { withBasePath } from "@/lib/base-path";

export function About() {
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  return (
    <section id="about" ref={ref} data-tone="dark" className="solid sheet-end about">
      <img
        className="about-photo"
        src={withBasePath("/assets/room/tedx.webp")}
        alt="Yasmin Blasi lifting the red TEDx X and smiling up at it"
        width={1600}
        height={1111}
        loading="lazy"
        decoding="async"
      />
      <div className="about-say">
        <h2 className="big reveal-on-scroll"><Words>I’m not your usual recruiter.</Words></h2>
        <p className="lead reveal-on-scroll">
          I came up through corporate HR, then left to build HireFound: fewer
          seats filled, more matches that last, and a direct line to me.
        </p>
        <p className="lead reveal-on-scroll">
          What I learn in interviews, I bring to the stage and the workshop.
          Same conversation, different chairs.
        </p>
        <a
          className="link reveal-on-scroll"
          href={LINKEDIN}
          target="_blank"
          rel="noopener noreferrer"
        >
          Follow me on LinkedIn
        </a>
      </div>
    </section>
  );
}
