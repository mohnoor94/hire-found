"use client";

import { Clip } from "@/components/site/clip";
import { VIDEOS } from "@/components/site/links";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { withBasePath } from "@/lib/base-path";

/** Everywhere you can hear her: the talk, her podcast, and being a guest. */
export function Listen() {
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  return (
    <section
      id="talk"
      ref={ref}
      data-field="day"
      data-chapter=""
      className="s-listen"
    >
      <h2 className="yb-head reveal-on-scroll">Now I talk about it. A lot.</h2>

      <div className="s-listen-talk">
        <Clip
          id="talk-play"
          className="s-film reveal-on-scroll"
          video={VIDEOS.tedx}
          image={withBasePath("/assets/yasmin/room-tedx.webp")}
          alt="Yasmin Blasi lifting the red TEDxZarqaUniversity X and smiling up at it"
          label={
            <>
              <strong>Watch my TEDx talk</strong>
              <br />8 minutes, in Arabic
            </>
          }
        />
        <div className="s-listen-say">
          <h3 className="yb-title reveal-on-scroll">
            “No one cares about you.”
          </h3>
          <p className="yb-lead reveal-on-scroll">
            It’s good news, I promise. People are busy with their own lives, so
            you’re free to try things, say what you think and get it wrong.
          </p>
        </div>
      </div>

      <div id="podcast" className="s-listen-malaf">
        <div className="s-listen-say">
          <h3 className="yb-title reveal-on-scroll">
            I co-host a podcast, Malaf{" "}
            <span lang="ar" dir="rtl">
              ملف
            </span>
          </h3>
          <p className="yb-lead reveal-on-scroll">
            It means “file”. Every episode, Dr. Walid Al Saleh, Maram Samara and
            I open one about work, and we don’t always agree.
          </p>
        </div>
        <div className="s-pair">
          <figure className="reveal-on-scroll">
            <Clip video={VIDEOS.malaf1} />
            <figcaption>
              <strong>Manager or employee: who’s the real victim?</strong>
              <br />
              Episode 1, in Arabic
            </figcaption>
          </figure>
          <figure className="reveal-on-scroll">
            <Clip video={VIDEOS.malaf2} />
            <figcaption>
              <strong>The old generation or the new one?</strong>
              <br />
              Episode 2, in Arabic
            </figcaption>
          </figure>
        </div>
      </div>

      <div className="s-listen-guest">
        <figure className="reveal-on-scroll">
          <Clip video={VIDEOS.iskandar} />
          <figcaption>
            <strong>
              “If life was all sunshine, we’d be a desert.”
            </strong>
            <br />
            On perfectionism, Iskandar podcast
          </figcaption>
        </figure>
        <figure className="reveal-on-scroll">
          <Clip
            video={VIDEOS.degree}
            image={withBasePath("/assets/yasmin/room-mamlaka.webp")}
          />
          <figcaption>
            <strong>Do you need a degree to get promoted?</strong>
            <br />
            Al Mamlaka TV
          </figcaption>
        </figure>
        <figure className="reveal-on-scroll">
          <Clip video={VIDEOS.professional} />
          <figcaption>
            <strong>What does being professional even mean?</strong>
            <br />
            Al Mamlaka TV
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
