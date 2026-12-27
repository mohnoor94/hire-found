"use client";

import { useState } from "react";
import { LINKEDIN, MALAF, onYouTube, VIDEOS } from "@/components/site/links";
import { hushRoom } from "@/components/site/room/room";
import { Words } from "@/components/site/words";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { BookButton } from "./book-button";
import { Film } from "./film";
import { PulledChair } from "./pulled-chair";

/** `ems` is how wide each line is at a size of one, so every row can fit its width. */
const TOPICS = [
  { topic: "Hiring, from both sides", ems: 8.6 },
  { topic: "Generations at work", ems: 7.84 },
  { topic: "Leadership and culture", ems: 8.87 },
  { topic: "How careers really go", ems: 8.35 },
] as const;

const WATCH = [
  { video: VIDEOS.malaf1, title: "Manager or employee: who’s the real victim?", where: "Malaf, the podcast I co-host", href: MALAF },
  { video: VIDEOS.malaf2, title: "The old generation or the new one?", where: "Malaf, episode 2", href: onYouTube(VIDEOS.malaf2) },
  { video: VIDEOS.brand, title: "How do you turn experience into a personal brand?", where: "E-NAS Studio, with Enas Ghazal", href: onYouTube(VIDEOS.brand) },
  { video: VIDEOS.degree, title: "Do you need a degree to get promoted?", where: "Al Mamlaka TV", href: onYouTube(VIDEOS.degree) },
  { video: VIDEOS.professional, title: "What does being professional mean?", where: "Al Mamlaka TV", href: onYouTube(VIDEOS.professional) },
  { video: VIDEOS.iskandar, title: "The curse of perfectionism", where: "Iskandar podcast", href: onYouTube(VIDEOS.iskandar) },
] as const;

export function Speaking() {
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  // One film at a time, so two never talk over each other.
  const [playing, setPlaying] = useState<string | null>(null);
  const play = (id: string) => {
    setPlaying(id);
    hushRoom(id === VIDEOS.tedx.id);
  };
  const talking = playing === VIDEOS.tedx.id;

  return (
    <>
      <section
        data-act="talk"
        data-tone="dark"
        data-playing={talking || undefined}
        className="act talk"
      >
        <span id="speaking" className="act-mark" />
        <span id="talk" className="act-mark" />
        <div className="act-hold">
          <h2><Words>“No one cares about you.”</Words></h2>
          <Film
            video={VIDEOS.tedx}
            label="Watch, 8 minutes in Arabic"
            className="talk-film"
            playing={talking}
            onPlay={() => play(VIDEOS.tedx.id)}
          />
        </div>
      </section>

      <section ref={ref} data-tone="light" className="solid sheet speaking">
        <div className="talk-say">
          <h3 className="big reveal-on-scroll">
            <Words>It’s good news.</Words>
          </h3>
          <p className="lead reveal-on-scroll">
            Most of the judging you worry about only happens in your head.
          </p>
          <div className="actions reveal-on-scroll">
            <BookButton id="speaking-book">Invite me to speak</BookButton>
            <a className="link" href={onYouTube(VIDEOS.tedx)} target="_blank" rel="noopener noreferrer">
              See the talk on YouTube
            </a>
          </div>
        </div>

        <div className="topics">
          <h3 className="lead reveal-on-scroll">Ask me to talk about</h3>
          <ul>
            {TOPICS.map(({ topic, ems }) => (
              <li
                key={topic}
                className="reveal-on-scroll"
                style={{ "--ems": ems } as React.CSSProperties}
              >
                <Words>{topic}</Words>
              </li>
            ))}
          </ul>
        </div>

        <div className="watch">
          <div className="watch-head">
            <h3 className="big reveal-on-scroll"><Words>Pull up a chair and listen.</Words></h3>
            <PulledChair beside={playing && !talking ? `film-${playing}` : null} />
          </div>
          <ul>
            {WATCH.map(({ video, title, where, href }) => (
              <li key={video.id} id={`film-${video.id}`} data-playing={playing === video.id || undefined} className="reveal-on-scroll">
                <Film
                  video={video}
                  playing={playing === video.id}
                  onPlay={() => play(video.id)}
                />
                <h4>{title}</h4>
                <p>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {where}
                  </a>
                </p>
              </li>
            ))}
          </ul>
          <p className="watch-more lead reveal-on-scroll">
            For what’s next,{" "}
            <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              follow me on LinkedIn
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
