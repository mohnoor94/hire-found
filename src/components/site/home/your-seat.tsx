"use client";

import Link from "next/link";
import { useState } from "react";
import { whatsApp } from "@/components/site/links";
import { askRoom } from "@/components/site/room/room";
import type { Room } from "@/components/site/room/layouts";
import { BookButton } from "./book-button";

const NEEDS: { room: Room; need: string; message: string }[] = [
  {
    room: "rows",
    need: "A speaker",
    message: "Hi Yasmin! I'd like to invite you to speak at an event.",
  },
  {
    room: "ring",
    need: "A workshop",
    message: "Hi Yasmin! I'd like to plan a workshop with you.",
  },
  {
    room: "pair",
    need: "Someone to hire",
    message: "Hi Yasmin! I need to hire someone and I'd like your help.",
  },
];

/** The last chair is the visitor's. Picking a need sets out the room for it. */
export function YourSeat() {
  const [picked, setPicked] = useState<(typeof NEEDS)[number] | null>(null);

  return (
    <section id="your-seat" data-act="one" data-tone="dark" className="act one">
      <div className="act-hold">
        <p className="welcome" lang="ar" dir="rtl">
          تفضّلوا
        </p>
        <h2>
          <span>This one’s</span> <span>yours.</span>
        </h2>
        <fieldset>
          <legend className="lead">What are you looking for?</legend>
          {NEEDS.map((option) => (
            <button
              key={option.room}
              type="button"
              className="choice"
              aria-pressed={picked?.room === option.room}
              onClick={() => {
                setPicked(option);
                askRoom(option.room);
              }}
            >
              {option.need}
            </button>
          ))}
          <Link className="choice" href="/jobs/">
            A job
          </Link>
        </fieldset>
        <div className="actions">
          <BookButton id="seat-book">Book a call</BookButton>
          <a
            id="seat-whatsapp"
            className="link"
            href={whatsApp(picked?.message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {picked ? "Send it on WhatsApp" : "WhatsApp me"}
          </a>
        </div>
      </div>
    </section>
  );
}
