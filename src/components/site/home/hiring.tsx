"use client";

import { whatsApp } from "@/components/site/links";
import { LiveVacancies } from "@/components/site/live-vacancies";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { BookButton } from "./book-button";

const SERVICES = [
  {
    title: "Recruitment",
    body: "From junior roles to senior management. I search, screen and shortlist, and stay with you through the offer.",
  },
  {
    title: "Executive search",
    body: "Leaders, specialists and the roles that stay open too long.",
  },
  {
    title: "Candidate assessment",
    body: "Structured interviews, with behavioural profiling where it helps.",
  },
  {
    title: "Hiring advice",
    body: "How to run your process, and what the market can realistically give you.",
  },
] as const;

export function Hiring() {
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  return (
    <>
      <section data-act="pair" data-tone="light" data-chapter="hiring" className="act pair">
        <span id="hiring" className="act-mark" />
        <div className="act-hold">
          <h2>
            <span>Two chairs.</span> <span>One honest talk.</span>
          </h2>
          <p className="lead">When it’s about one person, the room gets small. That’s how I recruit in Jordan and the Gulf.</p>
        </div>
      </section>

      <section ref={ref} data-tone="light" data-chapter="hiring" className="solid sheet-top hirefound">
        <div className="hirefound-say">
          <h2 className="big reveal-on-scroll">Anyone can fill a seat.</h2>
          <p className="lead reveal-on-scroll">
            I look for the person who belongs in it. HireFound is my boutique
            recruitment agency, and you work with me directly, from first call
            to first day.
          </p>
          <div className="actions reveal-on-scroll">
            <BookButton id="hiring-book">Tell me who you need</BookButton>
            <a
              className="link"
              href={whatsApp("Hi Yasmin! I'd like to talk about hiring for my company.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp me
            </a>
          </div>
        </div>
        <ul className="services">
          {SERVICES.map((service) => (
            <li key={service.title} className="reveal-on-scroll">
              <h3>{service.title}</h3>
              <p>{service.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <LiveVacancies />
    </>
  );
}
