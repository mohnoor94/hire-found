"use client";

import Link from "next/link";
import { useState } from "react";
import { whatsApp } from "@/components/site/links";
import { askRoom } from "@/components/site/room/room";
import type { Room } from "@/components/site/room/layouts";
import { Words } from "@/components/site/words";
import { OPEN_ROLES_ENABLED } from "@/lib/flags";
import { BookButton } from "./book-button";

const ALL_NEEDS: { room: Room; need: string; message?: string }[] = [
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
  // A job needs one chair and one person, so the room empties again.
  { room: "one", need: "A job" },
];
const NEEDS = OPEN_ROLES_ENABLED
  ? ALL_NEEDS
  : ALL_NEEDS.filter((option) => option.room !== "one");

/** The last chair is the visitor's. Picking a need sets out the room for it. */
export function YourSeat() {
  const [picked, setPicked] = useState<(typeof NEEDS)[number] | null>(null);

  return (
    <section id="your-seat" data-act="one" data-tone="dark" data-ground="plum" className="act one">
      <span id="seat" className="act-mark" />
      <div className="act-hold">
        <p className="welcome" lang="ar" dir="rtl">
          تفضّلوا
        </p>
        <h2>
          <span><Words>This one’s</Words></span>{" "}
          <span><Words from={2}>yours.</Words></span>
        </h2>
        <fieldset>
          <legend className="lead">You’ve seen every room. What do you need?</legend>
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
        </fieldset>
        <div className="actions">
          {OPEN_ROLES_ENABLED && picked?.room === "one" ? (
            <Link id="seat-jobs" className="btn" href="/jobs/">
              See open roles
            </Link>
          ) : (
            <BookButton id="seat-book">Book a call</BookButton>
          )}
          <a
            // Safari keeps the old underline when only the words change.
            key={picked?.message ? "send" : "ask"}
            id="seat-whatsapp"
            className="link"
            href={whatsApp(picked?.message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {picked?.message ? "Send it on WhatsApp" : "WhatsApp me"}
          </a>
        </div>
      </div>
    </section>
  );
}
