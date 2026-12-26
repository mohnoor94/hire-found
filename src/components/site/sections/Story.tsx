"use client";

import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { withBasePath } from "@/lib/base-path";

/** What she was afraid people would say. Her words, from her TEDx talk. */
const DOUBTS = [
  { en: "She doesn’t even have a website.", ar: "لسا ما عندها ويب سايت" },
  { en: "She hasn’t worked in years.", ar: "إلها كم من سنة ما اشتغلت" },
  { en: "Who does she think she is?", ar: "شو مفكرة حالها" },
] as const;

export function Story() {
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  return (
    <section id="story" ref={ref} data-field="burgundy" data-chapter="">
      <div className="s-voices">
        <div className="s-intro">
          <h2 className="s-huge">
            <span>What will</span> <span>people say?</span>
          </h2>
          <p className="yb-lead reveal-on-scroll">
            I’ve recruited for first jobs and for the C-suite. Then I took a
            break to be a mum. When I wanted to open my own agency, I could
            already hear them.
          </p>
        </div>

        <ul className="s-doubts">
          {DOUBTS.map((doubt) => (
            <li key={doubt.en}>
              <span>{doubt.en}</span>
              <span lang="ar" dir="rtl" className="yb-hand">
                {doubt.ar}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div data-field="blush" data-chapter="" className="s-anyway">
        <p>
          <span>I started</span> <span>anyway.</span>
        </p>
        <img
          src={withBasePath("/assets/yasmin/cut-tedx.webp")}
          alt="Yasmin Blasi lifting the red TEDx X and smiling up at it"
          width={1500}
          height={1378}
          loading="lazy"
          decoding="async"
        />
        <div>
          <p className="yb-lead reveal-on-scroll">
            No website, no launch video. I wrote one post on LinkedIn: I’m a
            recruiter, this is HireFound. And people came.
          </p>
          <p className="yb-lead reveal-on-scroll">
            Now I tell that story on stage, for anyone who is still waiting to
            feel ready.
          </p>
        </div>
      </div>
    </section>
  );
}
