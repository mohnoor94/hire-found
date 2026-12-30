"use client";

import { useState } from "react";
import { Words } from "@/components/site/words";
import { BookButton } from "./book-button";

/**
 * `ems` is how wide each line is at a size of one, so every row can fit its
 * width. `short` names the topic on the button.
 */
const TOPICS = [
  { topic: "Both sides of the interview", short: "interviews", ems: 10 },
  { topic: "Gen Z and the future of work", short: "Gen Z", ems: 10.85 },
  { topic: "Leadership and work culture", short: "leadership", ems: 11.06 },
  { topic: "Building a personal brand", short: "branding", ems: 9.91 },
  { topic: "From university to work", short: "first jobs", ems: 9.01 },
  { topic: "How careers really go", short: "careers", ems: 8.35 },
] as const;
const FRONT = TOPICS.length - 1;

/**
 * What she talks about, in rows. The topic you pick stands up in the front row,
 * and the ones that were ahead of it each step back.
 */
export function Topics() {
  /** Topics from the back row to the front. */
  const [rows, setRows] = useState<number[]>(() => TOPICS.map((_, i) => i));
  const [called, setCalled] = useState<number | null>(null);
  /** A row that moves under a resting pointer is not being pointed at. */
  const [resting, setResting] = useState(false);
  const front = rows[FRONT];

  return (
    <div className="topics">
      <h3 className="lead reveal-on-scroll">Pick a topic for your event</h3>
      <ul data-resting={resting || undefined} onPointerMove={() => setResting(false)}>
        {TOPICS.map(({ topic, ems }, i) => (
          <li
            key={topic}
            className="reveal-on-scroll"
            data-row={rows.indexOf(i) + 1}
            data-called={called === i || undefined}
            style={{ "--ems": ems } as React.CSSProperties}
          >
            <button
              type="button"
              aria-pressed={front === i}
              onClick={() => {
                if (front === i) return;
                setRows([...rows.filter((row) => row !== i), i]);
                setCalled(i);
                setResting(true);
              }}
            >
              <Words>{topic}</Words>
            </button>
          </li>
        ))}
      </ul>
      <p className="lead reveal-on-scroll">
        Have another topic in mind? Let’s talk about it.
      </p>
      <div className="actions reveal-on-scroll">
        <BookButton id="topic-book" note={`Talk topic: ${TOPICS[front].topic}`}>
          {`Invite me to talk about ${TOPICS[front].short}`}
        </BookButton>
      </div>
    </div>
  );
}
