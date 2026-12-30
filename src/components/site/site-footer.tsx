"use client";

import Link from "next/link";
import { EMAIL, INSTAGRAM, LINKEDIN, whatsApp } from "@/components/site/links";
import { DEFAULTS } from "@/lib/jobs/types";
import { withBasePath } from "@/lib/base-path";
import { OPEN_ROLES_ENABLED } from "@/lib/flags";
import { NOOR } from "@/lib/seo/structured-data";
import { BookButton } from "@/components/site/home/book-button";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

/** The visitor's chair, from the front, with her name on it. */
function Chair() {
  return (
    <svg className="chair" viewBox="0 0 320 380" aria-hidden="true">
      <rect className="chair-back" x="32" width="256" height="420" rx="78" />
      <text x="160" y="92">
        Yasmin
      </text>
      <text x="160" y="136">
        Blasi
      </text>
      <rect className="chair-front" x="70" y="250" width="180" height="130" />
      <g className="chair-label">
        <rect x="184" y="292" width="34" height="40" />
        <image href={withBasePath("/assets/hirefound-signature.svg")} x="191" y="302" width="20" height="22" />
      </g>
      <rect className="chair-seat" x="83" y="206" width="154" height="88" rx="28" />
      <rect className="chair-arm" y="150" width="84" height="280" rx="42" />
      <rect className="chair-arm" x="236" y="150" width="84" height="280" rx="42" />
    </svg>
  );
}

/** The page ends beside the visitor's chair. */
export function SiteFooter() {
  const ref = useScrollReveal<HTMLElement>({ selector: ".chair", threshold: 0.4, rootMargin: "0px" });

  return (
    <footer id="contact" ref={ref} data-tone="light" data-ground="blush" className="site-footer sheet-top">
      <div className="footer-say">
        <p className="footer-line">
          <span>Comfortable?</span> <span>Let’s talk.</span>
        </p>
        <div className="footer-ways">
          <BookButton id="footer-book-a-call">Book a call</BookButton>
          <ul>
            <li>
              <a href={whatsApp()} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>
            <li>
              <a href={EMAIL}>{DEFAULTS.email}</a>
            </li>
            <li>
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            {OPEN_ROLES_ENABLED ? (
              <li>
                <Link href="/jobs/">Open roles</Link>
              </li>
            ) : null}
          </ul>
        </div>
        <p className="footer-small">
          <span>© 2026 HireFound</span>
          <span className="footer-dot" aria-hidden="true">·</span>
          <span className="footer-credit">
            Built with{" "}
            <span className="sr-only">love</span>
            <svg
              className="footer-heart"
              viewBox="0 0 16 16"
              width="14"
              height="14"
              aria-hidden="true"
            >
              <path
                fill="currentColor"
                d="M8 14.25 2.4 8.92a3.78 3.78 0 0 1 0-5.45 3.92 3.92 0 0 1 5.47 0L8 3.6l.13-.13a3.92 3.92 0 0 1 5.47 0 3.78 3.78 0 0 1 0 5.45L8 14.25Z"
              />
            </svg>{" "}
            by{" "}
            <a
              className="footer-maker"
              href={NOOR.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="footer-maker-dot" aria-hidden="true" />
              <span>{NOOR.name}</span>
              <svg
                className="footer-maker-arrow"
                viewBox="0 0 16 16"
                width="13"
                height="13"
                aria-hidden="true"
              >
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10"
                />
              </svg>
            </a>
          </span>
          <span className="footer-dot" aria-hidden="true">·</span>
          <Link className="footer-making" href="/finding-the-seat/">
            How this site was made
          </Link>
        </p>
      </div>
      <Chair />
    </footer>
  );
}
