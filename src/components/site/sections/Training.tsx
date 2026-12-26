"use client";

import { useBookingModal } from "@/components/site/cal-dialog";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { withBasePath } from "@/lib/base-path";

export function Training() {
  const { open } = useBookingModal();
  const ref = useScrollReveal<HTMLElement>({ staggerMs: 60 });

  return (
    <section
      id="training"
      ref={ref}
      data-field="honey"
      data-chapter=""
      className="s-train"
    >
      <h2 className="s-huge">
        <span>Nobody learns</span> <span>to interview</span>{" "}
        <span>from a slide.</span>
      </h2>
      <div>
        <p className="yb-lead reveal-on-scroll">
          So in my workshops we practise, out loud, until it feels normal.
        </p>
        <div className="s-who">
          <div className="reveal-on-scroll">
            <h3 className="yb-title">For companies</h3>
            <p className="yb-body">
              Interviewing and hiring well, clear communication, personal
              branding, and working across generations.
            </p>
          </div>
          <div className="reveal-on-scroll">
            <h3 className="yb-title">For universities and graduates</h3>
            <p className="yb-body">
              What employers actually expect, and how to walk into a first job
              ready for it.
            </p>
          </div>
        </div>
        <div className="yb-actions">
          <button
            type="button"
            id="training-book"
            className="yb-btn"
            onClick={(e) => open(e.currentTarget)}
          >
            Plan a workshop
          </button>
        </div>
      </div>
      <img
        src={withBasePath("/assets/yasmin/cut-summit.webp")}
        alt="Yasmin Blasi smiling, in a black waistcoat"
        width={529}
        height={733}
        loading="lazy"
        decoding="async"
      />
    </section>
  );
}
