"use client";

import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { withBasePath } from "@/lib/base-path";

/** The list she had before opening HireFound, and what became of it. */
const LIST = [
  { item: "Get everything perfect" },
  { item: "Film a launch video" },
  { item: "Make the website", done: "later", note: "Hi, you’re on it." },
  { item: "Just start", done: "first" },
] as const;

export function Story() {
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 70 });

  return (
    <section
      id="story"
      ref={ref}
      data-field="day"
      data-chapter=""
      className="s-story"
    >
      <div className="s-story-say">
        <h2 className="yb-head reveal-on-scroll">
          I kept putting off this website.
        </h2>
        <div className="s-story-text yb-lead">
          <p className="reveal-on-scroll">
            I’ve worked in HR and recruitment for more than ten years. I took a
            lovely break to be a mum, then came back to the part I like most:
            finding the right person for the right job.
          </p>
          <p className="reveal-on-scroll">
            So I wanted my own small agency, HireFound. The old me would have
            waited until every single thing was ready.
          </p>
        </div>
        <ul className="s-list reveal-on-scroll">
          {LIST.map((line) => (
            <li key={line.item} data-done={"done" in line ? line.done : undefined}>
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <circle cx="16" cy="16" r="14.5" />
                <path d="M9.5 16.5l4.6 4.6 8.6-9.4" pathLength="1" />
              </svg>
              <span>
                {line.item}
                <span className="sr-only">
                  {"done" in line ? " (done)" : " (not done)"}
                </span>
                {"note" in line ? <small>{line.note}</small> : null}
              </span>
            </li>
          ))}
        </ul>
        <p className="yb-lead reveal-on-scroll">
          I wrote one post on LinkedIn instead. No website, no video. I’m a
          recruiter, this is HireFound, yalla. And people came.
        </p>
      </div>
      <figure className="reveal-on-scroll">
        <img
          src={withBasePath("/assets/yasmin/expo-portrait.webp")}
          alt="Yasmin Blasi smiling in a cream suit, holding her speaker award at AI Expo"
          width={1040}
          height={1300}
          loading="lazy"
          decoding="async"
        />
        <figcaption>Me at AI Expo, as a speaker.</figcaption>
      </figure>
    </section>
  );
}
