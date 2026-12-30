"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { withBasePath } from "@/lib/base-path";
import { OPEN_ROLES_ENABLED } from "@/lib/flags";
import { whatsApp } from "@/components/site/links";
import { Seats } from "@/components/site/seats";
import { Words } from "@/components/site/words";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { BookButton } from "./book-button";

// Direct process.env checks let Turbopack dead-code-eliminate OpenSeats
// (and its Firebase dependency graph) when open roles are disabled.
const OpenSeats =
  process.env.NEXT_PUBLIC_ENABLE_OPEN_ROLES === "1" ||
  process.env.NEXT_PUBLIC_ENABLE_OPEN_ROLES === "true" ||
  process.env.NEXT_PUBLIC_ENABLE_OPEN_ROLES === "yes" ||
  process.env.NEXT_PUBLIC_ENABLE_OPEN_ROLES === "on"
    ? dynamic(() => import("./open-seats").then((mod) => mod.OpenSeats), {
        ssr: false,
      })
    : null;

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
      <section data-act="pair" data-tone="light" className="act pair">
        <span id="hiring" className="act-mark" />
        <div className="act-hold">
          <h2>
            <span><Words>I find the</Words></span>{" "}
            <span><Words from={3}>right person.</Words></span>
          </h2>
          <p className="lead">
            Two chairs, one honest talk. That’s how I recruit for companies in
            Jordan and the Gulf.
          </p>
          <div className="actions">
            <BookButton id="hiring-room-book">Tell me who you need</BookButton>
            {OPEN_ROLES_ENABLED ? (
              <Link className="link" href="/jobs/">
                Looking for a job?
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <section ref={ref} data-tone="light" className="solid sheet-top hirefound">
        <div className="hirefound-say">
          <h2 className="big reveal-on-scroll"><Words>Anyone can fill a</Words>{" "}
            <img
              className="seat-word"
              src={withBasePath("/assets/yasmin/chair.webp")}
              alt="seat"
              width={732}
              height={495}
              loading="lazy"
              decoding="async"
            />
          </h2>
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
              <Seats scene={service.scene} />
              <h3>{service.title}</h3>
              <p>{service.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {OpenSeats ? <OpenSeats /> : null}
    </>
  );
}
