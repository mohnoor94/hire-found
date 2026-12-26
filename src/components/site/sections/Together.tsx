"use client";

import { HireFoundMark } from "@/components/site/brand";
import { useBookingModal } from "@/components/site/cal-dialog";
import { whatsApp } from "@/components/site/links";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { withBasePath } from "@/lib/base-path";

const WAYS = [
  {
    id: "talks",
    title: "Invite me to speak",
    body: "Starting before you’re ready, the generations at work, what people really say about their company, and how careers really go. On my own, or on a panel.",
    action: "Invite me",
  },
  {
    id: "training",
    title: "Let me work with your team",
    body: "Nobody learns to interview from a slide, so we practise out loud: interviewing, assessing people fairly, communicating, working across generations. Universities and bootcamps too, for anyone walking into a first job.",
    action: "Plan a workshop",
  },
  {
    id: "hiring",
    title: "Find your people with me",
    body: "That’s HireFound, my boutique agency for Jordan and the GCC. You talk to me, not to a department. Junior roles to the C-suite, executive search, candidate assessment and honest advice.",
    action: "Tell me who you need",
  },
] as const;

export function Together() {
  const { open } = useBookingModal();
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  return (
    <section
      id="work"
      ref={ref}
      data-field="day"
      data-chapter=""
      className="s-together"
    >
      <figure className="reveal-on-scroll">
        <img
          src={withBasePath("/assets/yasmin/summit.webp")}
          alt="Yasmin Blasi at the Impactful Minds Summit in Jordan"
          width={1200}
          height={1600}
          loading="lazy"
          decoding="async"
        />
        <figcaption>At the Impactful Minds Summit.</figcaption>
      </figure>
      <div>
        <h2 className="yb-head reveal-on-scroll">
          Want to do something together?
        </h2>
        <div className="s-ways">
          {WAYS.map((way) => (
            <article key={way.id} id={way.id} className="reveal-on-scroll">
              <div>
                <h3 className="yb-title">{way.title}</h3>
                {way.id === "hiring" ? (
                  <HireFoundMark
                    className="s-hf"
                    role="img"
                    aria-label="HireFound"
                  />
                ) : null}
              </div>
              <div>
                <p className="yb-lead">{way.body}</p>
                <div className="yb-actions">
                  <button
                    type="button"
                    id={`${way.id}-book`}
                    className="yb-btn"
                    onClick={(e) => open(e.currentTarget)}
                  >
                    {way.action}
                  </button>
                  {way.id === "hiring" ? (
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
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
