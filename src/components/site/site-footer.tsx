"use client";

import Link from "next/link";
import { useBookingModal } from "@/components/site/cal-dialog";
import {
  EMAIL,
  INSTAGRAM,
  LINKEDIN,
  whatsApp,
} from "@/components/site/links";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

/** One clear way to reach her, signed with her name. */
export function SiteFooter() {
  const { open } = useBookingModal();
  const ref = useScrollReveal<HTMLElement>({ threshold: 0.4 });

  return (
    <footer id="contact" ref={ref} data-field="burgundy" className="s-end">
      <div className="s-end-main">
        <div className="s-end-say">
          <h2 className="yb-display">Let’s talk.</h2>
          <p className="yb-lead">
            A stage, a workshop, or a role you can’t fill. Tell me what you have
            in mind.
          </p>
          <div className="yb-actions">
            <button
              type="button"
              id="footer-book-a-call"
              className="yb-btn"
              onClick={(e) => open(e.currentTarget)}
            >
              Book a call
            </button>
            <a
              href={whatsApp()}
              target="_blank"
              rel="noopener noreferrer"
              className="yb-link"
            >
              WhatsApp me
            </a>
          </div>
        </div>
        <p
          className="yb-hand s-sign reveal-on-scroll"
          lang="ar"
          dir="rtl"
          aria-hidden="true"
        >
          ياسمين
        </p>
      </div>
      <div className="s-end-foot">
        <p>Yasmin Blasi, Jordan</p>
        <nav aria-label="Contact and social">
          <a href={EMAIL}>Email</a>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          <Link href="/jobs/">Open roles</Link>
          <a href="https://bynoor.io" target="_blank" rel="noopener noreferrer">
            Site by Noor
          </a>
        </nav>
      </div>
    </footer>
  );
}
