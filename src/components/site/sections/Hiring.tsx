"use client";

import { useBookingModal } from "@/components/site/cal-dialog";
import { whatsApp } from "@/components/site/links";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const SERVICES = [
  {
    title: "Recruitment",
    body: "From junior roles to senior management: finding, screening and shortlisting, through to the offer.",
  },
  {
    title: "Executive search",
    body: "Leadership, specialists, and the roles that are hard to fill.",
  },
  {
    title: "Candidate assessment",
    body: "Structured interviews, and behavioural profiling where it helps.",
  },
  {
    title: "Hiring advice",
    body: "How to run your process, and what the market will realistically give you.",
  },
] as const;

export function Hiring() {
  const { open } = useBookingModal();
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  return (
    <section
      id="hiring"
      ref={ref}
      data-field="linen"
      data-chapter=""
      data-tone="deep"
      className="s-section s-hiring-field"
    >
      <h2 className="s-huge s-hirefound">
        <span className="sr-only">I find the right person. That’s </span>
        HireFound.
      </h2>
      <div className="s-hiring">
        <div>
          <p className="yb-head reveal-on-scroll">I find the right person.</p>
          <p className="yb-lead reveal-on-scroll">
            My boutique recruitment agency for Jordan and the GCC. You talk to
            me, not to a department.
          </p>
          <div className="yb-actions">
            <button
              type="button"
              id="hiring-book"
              className="yb-btn"
              onClick={(e) => open(e.currentTarget)}
            >
              Tell me who you need
            </button>
            <a
              id="services-whatsapp-employer"
              href={whatsApp(
                "Hi Yasmin! I'm reaching out regarding hiring for my company.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="yb-link"
            >
              WhatsApp me
            </a>
          </div>
        </div>
        <ul className="s-list">
          {SERVICES.map((service) => (
            <li key={service.title} className="reveal-on-scroll">
              <h3 className="yb-head">{service.title}</h3>
              <p className="yb-body">{service.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
