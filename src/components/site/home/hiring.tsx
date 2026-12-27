"use client";

import { whatsApp } from "@/components/site/links";
import { Seats } from "@/components/site/seats";
import { LiveVacancies } from "@/components/site/live-vacancies";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { BookButton } from "./book-button";

const SERVICES = [
  {
    title: "Recruitment",
    scene: "recruitment",
    body: "From junior roles to senior management. I search, screen and shortlist, and stay with you through the offer.",
  },
  {
    title: "Executive search",
    scene: "search",
    body: "Leaders, specialists and the roles that stay open too long.",
  },
  {
    title: "Candidate assessment",
    scene: "assessment",
    body: "Structured interviews, with behavioural profiling where it helps.",
  },
  {
    title: "Hiring advice",
    scene: "advice",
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
            <span>I find the</span> <span>right person.</span>
          </h2>
          <p className="lead">
            Two chairs, one honest talk. That’s how I recruit for companies in
            Jordan and the Gulf.
          </p>
          <div className="actions">
            <BookButton id="hiring-room-book">Tell me who you need</BookButton>
            <a className="link" href="#vacancies">
              Looking for a job?
            </a>
          </div>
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
              <div>
                <h3>{service.title}</h3>
                <p>{service.body}</p>
              </div>
              <Seats scene={service.scene} />
            </li>
          ))}
        </ul>
      </section>

      <LiveVacancies />
    </>
  );
}
