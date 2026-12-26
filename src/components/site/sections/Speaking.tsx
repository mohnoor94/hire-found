"use client";

import { useBookingModal } from "@/components/site/cal-dialog";
import { Clip } from "@/components/site/clip";
import { VIDEOS } from "@/components/site/links";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { withBasePath } from "@/lib/base-path";

const TOPICS = [
  "Starting before you’re ready",
  "Generations at work",
  "Leadership and culture",
  "How careers really go",
] as const;

/** Her talk first, then what she speaks about, then everywhere else to hear her. */
export function Speaking() {
  const { open } = useBookingModal();
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  return (
    <section
      id="speaking"
      ref={ref}
      data-field="linen"
      data-chapter=""
      className="s-speaking"
    >
      <h2 className="sr-only">Speaking</h2>
      <div id="talk" className="s-talk">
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
        <div className="s-title">
          <h3 className="s-huge">
            <span>“No one</span> <span>cares</span> <span>about you.”</span>
          </h3>
          <div className="reveal-on-scroll">
            <p className="yb-lead">
              That’s the title of my talk, and it’s good news. People are busy
              with their own lives, so you’re free to try, to say what you think
              and to get it wrong.
            </p>
            <button
              type="button"
              id="speaking-book"
              className="yb-btn"
              onClick={(e) => open(e.currentTarget)}
            >
              Invite me to speak
            </button>
          </div>
        </div>
      </div>

      <div className="s-topics-field" data-field="blush" data-chapter="">
        <h3 className="yb-lead reveal-on-scroll">
          On my own or on a panel, I speak about
        </h3>
        <ul className="s-topics">
          {TOPICS.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
      </div>

      <div
        id="podcast"
        className="s-malaf"
        data-field="burgundy"
        data-chapter=""
      >
        <p
          className="s-malaf-word yb-hand"
          lang="ar"
          dir="rtl"
          aria-hidden="true"
        >
          ملف
        </p>
        <div className="s-malaf-say">
          <h3 className="yb-display reveal-on-scroll">
            I <span className="whitespace-nowrap">co-host</span> Malaf.
          </h3>
          <p className="yb-lead reveal-on-scroll">
            It means “file”. In every episode, Dr. Walid Al Saleh, Maram Samara
            and I open one about work. Then, a few conversations where I was the
            guest. All in Arabic.
          </p>
        </div>
        <div className="s-watch">
          <figure className="reveal-on-scroll">
            <Clip video={VIDEOS.malaf1} />
            <figcaption>
              <strong>Manager or employee: who’s the real victim?</strong>
              <br />
              Malaf, episode 1
            </figcaption>
          </figure>
          <figure className="reveal-on-scroll">
            <Clip video={VIDEOS.malaf2} />
            <figcaption>
              <strong>The old generation or the new one?</strong>
              <br />
              Malaf, episode 2
            </figcaption>
          </figure>
          <figure className="reveal-on-scroll">
            <Clip video={VIDEOS.iskandar} />
            <figcaption>
              <strong>The curse of perfectionism</strong>
              <br />
              Iskandar podcast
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
              <strong>What does being professional mean?</strong>
              <br />
              Al Mamlaka TV
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
