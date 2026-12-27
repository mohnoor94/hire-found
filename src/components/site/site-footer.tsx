"use client";

import Link from "next/link";
import { EMAIL, INSTAGRAM, LINKEDIN, whatsApp } from "@/components/site/links";
import { DEFAULTS } from "@/lib/jobs/types";
import { withBasePath } from "@/lib/base-path";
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
            <li>
              <Link href="/jobs/">Open roles</Link>
            </li>
          </ul>
        </div>
        <p className="footer-small">
          © 2026 HireFound. Built with love by{" "}
          <a href="https://bynoor.io" target="_blank" rel="noopener noreferrer">
            Noor
          </a>
        </p>
      </div>
      <Chair />
    </footer>
  );
}
