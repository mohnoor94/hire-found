"use client";

import { useState } from "react";
import { LINKEDIN, MALAF, onYouTube, VIDEOS } from "@/components/site/links";
import { hushRoom } from "@/components/site/room/room";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { BookButton } from "./book-button";
import { Film } from "./film";

const TOPICS = [
  "Hiring, from both sides",
  "Generations at work",
  "Leadership and culture",
  "How careers really go",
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

  const [playing, setPlaying] = useState(false);

  return (
    <>
      <section
        data-act="talk"
        data-tone="dark"
        data-chapter="speaking"
        data-playing={playing || undefined}
        className="act talk"
      >
        <span id="speaking" className="act-mark" />
        <span id="talk" className="act-mark" />
        <div className="act-hold">
          <h2>“No one cares about you.”</h2>
          <Film
            video={VIDEOS.tedx}
            label="Watch, 8 minutes in Arabic"
            className="talk-film"
            onPlay={() => {
              setPlaying(true);
              hushRoom();
            }}
          />
        </div>
      </section>

      <section ref={ref} data-tone="light" data-chapter="speaking" className="solid sheet speaking">
        <div className="talk-say">
          <p className="big reveal-on-scroll">
            It’s good news. Most of the judging you worry about only happens in
            your head.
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
            {TOPICS.map((topic) => (
              <li key={topic} className="reveal-on-scroll">
                {topic}
              </li>
            ))}
          </ul>
        </div>

        <div className="watch">
          <h3 className="big reveal-on-scroll">Pull up a chair and listen.</h3>
          <ul>
            {WATCH.map(({ video, title, where, href }) => (
              <li key={video.id} className="reveal-on-scroll">
                <Film video={video} />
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
