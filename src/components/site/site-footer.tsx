"use client";

import Link from "next/link";
import { useBookingModal } from "@/components/site/cal-dialog";
import {
  EMAIL,
  INSTAGRAM,
  LINKEDIN,
  whatsApp,
} from "@/components/site/links";

export function SiteFooter() {
  const { open } = useBookingModal();

  return (
    <footer id="contact" data-field="day" className="s-end">
      <h2 className="yb-display">So, what are you waiting for?</h2>
      <div className="s-end-say">
        <p className="yb-lead">
          Tell me about your event, your team, or the thing you keep putting off.
        </p>
        <div className="yb-actions">
          <button
            type="button"
            id="footer-book-a-call"
            className="yb-btn"
            onClick={(e) => open(e.currentTarget)}
          >
            Say hello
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
      <p className="s-sign yb-hand" lang="ar" dir="rtl">
        ياسمين
      </p>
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
        </nav>
        <p>
          © 2026 HireFound. Site{" "}
          <a href="https://bynoor.io" target="_blank" rel="noopener noreferrer">
            by Noor
          </a>
        </p>
      </div>
    </footer>
  );
}
