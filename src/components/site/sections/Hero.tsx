"use client";

import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { withBasePath } from "@/lib/base-path";

/** She says hello. The story below explains the headline. */
export function Hero() {
  const ref = useScrollProgress<HTMLElement>();

  return (
    <section
      id="hero"
      ref={ref}
      data-field="night"
      data-chapter=""
      className="s-hello"
    >
      <div className="s-hello-photo">
        <img
          className="s-hello-back"
          src={withBasePath("/assets/yasmin/stage-plate.webp")}
          alt=""
          width={1600}
          height={900}
          fetchPriority="high"
        />
        <img
          className="s-hello-her"
          src={withBasePath("/assets/yasmin/stage-yasmin.webp")}
          alt="Yasmin Blasi on stage, chin on her hand, laughing at something someone said"
          width={1700}
          height={1551}
          fetchPriority="high"
        />
      </div>
      <h1>
        <span className="yb-lead">Hi, I’m Yasmin.</span>{" "}
        <span className="yb-display">I started before I was ready.</span>
      </h1>
      <p className="yb-lead">
        I speak, train, recruit and co-host a podcast, all about work and the
        people in it.
      </p>
      <a id="hero-story" href="#story" className="yb-link">
        Here’s how I started
      </a>
    </section>
  );
}
