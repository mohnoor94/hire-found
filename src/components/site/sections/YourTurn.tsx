"use client";

import { useState } from "react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

/** What people tell themselves, and what she says to it in her talks. */
const REASONS = [
  {
    ask: "It’s not perfect yet",
    answer: "It’s only perfect in your head. Put it out, find the gaps, fix them as you go.",
  },
  {
    ask: "I’m not ready",
    answer: "Everything takes practice, and you can’t practise what you never try. Go once. Then go again.",
  },
  {
    ask: "They might say no",
    answer: "If you never ask, it’s already a no. A hundred percent. So go and ask.",
  },
  {
    ask: "People will talk",
    answer: "They have their own lives to worry about. You’re one minute of their day.",
  },
  {
    ask: "My plan fell apart",
    answer: "That’s normal. Do your best with what’s in your hands. The rest was never yours to control.",
  },
  {
    ask: "I don’t know what I want",
    answer: "Most of us don’t. Ask someone you like listening to, take what helps, and then you decide.",
  },
] as const;

export function YourTurn() {
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 90 });
  const [picked, setPicked] = useState(0);

  return (
    <section
      id="your-turn"
      ref={ref}
      data-field="day"
      data-chapter=""
      className="s-turn"
    >
      <h2 className="yb-display reveal-on-scroll">What are you putting off?</h2>
      <p className="yb-lead reveal-on-scroll">
        Pick your reason, and I’ll tell you what I think.
      </p>
      <div className="s-turn-grid">
        <div
          className="s-asks reveal-on-scroll"
          role="group"
          aria-label="Pick your reason"
        >
          {REASONS.map((reason, i) => (
            <button
              key={reason.ask}
              type="button"
              aria-pressed={picked === i}
              onClick={() => setPicked(i)}
            >
              {reason.ask}
            </button>
          ))}
        </div>
        <div className="s-answer" aria-live="polite">
          <div key={picked}>
            <p className="yb-say">{REASONS[picked].answer}</p>
            <p className="yb-lead">
              What’s the worst that could happen? If you can live with that, go.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
