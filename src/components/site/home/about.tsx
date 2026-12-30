"use client";

import { useState } from "react";
import { INSTAGRAM, LINKEDIN } from "@/components/site/links";
import { Seats } from "@/components/site/seats";
import { Words } from "@/components/site/words";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { withBasePath } from "@/lib/base-path";

const ROOMS = [
  {
    src: "/assets/room/tedx.webp",
    width: 1600,
    height: 1111,
    position: "50% 24%",
    room: "TEDx stage",
    note: "“No One Cares About You”",
    alt: "Yasmin Blasi lifting the red TEDx X and smiling up at it",
  },
  {
    src: "/assets/room/panel.webp",
    width: 1600,
    height: 1205,
    position: "50% 18%",
    room: "Panel chair",
    note: "Digital Graduates Industry Meetup",
    alt: "Yasmin Blasi smiling from a white armchair on stage at Digital Graduates Industry Meetup",
  },
  {
    src: "/assets/room/mamlaka.webp",
    width: 900,
    height: 391,
    position: "54% 18%",
    room: "Al Mamlaka TV",
    note: "On degrees, promotions, and professionalism",
    alt: "Yasmin Blasi smiling during an interview on Al Mamlaka TV",
  },
  {
    src: "/assets/room/expo.webp",
    width: 540,
    height: 700,
    position: "50% 34%",
    room: "AI Expo",
    note: "Speaker on talent and the workplace",
    alt: "Yasmin Blasi holding her speaker certificate at AI Expo",
  },
] as const;

export function About() {
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });
  const [active, setActive] = useState(0);
  const current = ROOMS[active];

  return (
    <section id="about" ref={ref} data-tone="dark" className="solid sheet-end about">
      <div className="about-head">
        <h2 className="big reveal-on-scroll">
          <Words>Over ten years of working with people.</Words>
        </h2>
        <div className="about-story">
          <p className="lead reveal-on-scroll">
            Five of them in HR and talent acquisition. Today I’m the founder
            and managing director of HireFound, a TEDx speaker, a trainer and
            co-host of the Malaf podcast.
          </p>
          <p className="lead reveal-on-scroll">
            What I learn in interviews, I bring to the stage and the workshop.
            Same conversation, different chairs.
          </p>
        </div>
      </div>

      <div className="about-rooms">
        <div className="about-stage reveal-on-scroll">
          <div className="about-frame">
            {ROOMS.map((item, i) => (
              <img
                key={item.src}
                src={withBasePath(item.src)}
                alt={item.alt}
                width={item.width}
                height={item.height}
                loading="lazy"
                decoding="async"
                data-active={active === i || undefined}
                style={{ objectPosition: item.position }}
              />
            ))}
            <div className="about-caption">
              <div>
                <span className="about-caption-title">{current.room}</span>
                <span className="about-caption-note">{current.note}</span>
              </div>
              <span className="about-count">
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(ROOMS.length).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>

        <div className="about-chairs">
          <div className="about-chairs-head reveal-on-scroll">
            <Seats scene="hers" />
            <p>A few of the rooms</p>
          </div>
          <ul className="about-list reveal-on-scroll">
            {ROOMS.map((item, i) => (
              <li key={item.room}>
                <button
                  type="button"
                  aria-pressed={active === i}
                  onClick={() => setActive(i)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setActive(i);
                  }}
                >
                  <span className="about-index">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="about-room">{item.room}</span>
                  <span className="about-note">{item.note}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="actions reveal-on-scroll">
            <a
              className="link"
              href={LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
            >
              Follow me on LinkedIn
            </a>
            <a
              className="link"
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
