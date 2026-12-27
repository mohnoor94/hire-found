"use client";

import { useSyncExternalStore } from "react";
import { NEXT_LIVE, VIDEOS } from "@/components/site/links";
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
  { video: VIDEOS.malaf1, title: "Manager or employee: who’s the real victim?", where: "Malaf, the podcast I co-host" },
  { video: VIDEOS.malaf2, title: "The old generation or the new one?", where: "Malaf, episode 2" },
  { video: VIDEOS.degree, title: "Do you need a degree to get promoted?", where: "Al Mamlaka TV" },
  { video: VIDEOS.professional, title: "What does being professional mean?", where: "Al Mamlaka TV" },
  { video: VIDEOS.iskandar, title: "The curse of perfectionism", where: "Iskandar podcast" },
] as const;

const never = () => () => {};

function NextLive() {
  // The page is built once, so only the browser knows if this is still ahead.
  const ahead = useSyncExternalStore(
    never,
    () => Date.now() < Date.parse(NEXT_LIVE.ends),
    () => false,
  );
  if (!ahead) return null;
  return (
    <a className="live" href={NEXT_LIVE.url} target="_blank" rel="noopener noreferrer">
      <strong>Next, live on YouTube: {NEXT_LIVE.title}</strong>
      <span>{NEXT_LIVE.when}</span>
    </a>
  );
}

export function Speaking() {
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  return (
    <section id="speaking" ref={ref} data-tone="light" data-chapter="speaking" className="solid sheet speaking">
      <div id="talk" className="talk">
        <h2 className="huge reveal-on-scroll">“No one cares about you.”</h2>
        <Film
          video={VIDEOS.tedx}
          label="Watch, 8 minutes in Arabic"
          className="talk-film reveal-on-scroll"
        />
        <div className="talk-say reveal-on-scroll">
          <p className="lead">
            That’s my TEDx talk, and it’s good news. Most of the
            judging you worry about only happens in your head.
          </p>
          <BookButton id="speaking-book">Invite me to speak</BookButton>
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
        <NextLive />
        <ul>
          {WATCH.map(({ video, title, where }) => (
            <li key={video.id} className="reveal-on-scroll">
              <Film video={video} />
              <h4>{title}</h4>
              <p>{where}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
