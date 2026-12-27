"use client";

import Link from "next/link";
import { EMAIL, INSTAGRAM, LINKEDIN, whatsApp } from "@/components/site/links";
import { DEFAULTS } from "@/lib/jobs/types";
import { withBasePath } from "@/lib/base-path";
import { BookButton } from "@/components/site/home/book-button";

export function SiteFooter() {
  return (
    <footer id="contact" data-tone="dark" className="site-footer sheet-top">
      <p className="footer-name" aria-hidden="true">
        Yasmin Blasi
      </p>
      <div className="footer-row">
        <img
          src={withBasePath("/assets/hirefound-signature.svg")}
          alt="HireFound"
          className="footer-logo"
        />
        <ul>
          <li>
            <BookButton id="footer-book-a-call" className="link">
              Book a call
            </BookButton>
          </li>
          <li>
            <a className="link" href={whatsApp()} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </li>
          <li>
            <a className="link" href={EMAIL}>
              {DEFAULTS.email}
            </a>
          </li>
        </ul>
        <ul>
          <li>
            <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a className="link" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          </li>
          <li>
            <Link className="link" href="/jobs/">
              Open roles
            </Link>
          </li>
        </ul>
        <p>
          © 2026 HireFound
          <br />
          Built with love by{" "}
          <a className="link" href="https://bynoor.io" target="_blank" rel="noopener noreferrer">
            Noor
          </a>
        </p>
      </div>
    </footer>
  );
}
