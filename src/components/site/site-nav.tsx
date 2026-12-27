"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useBookingModal } from "@/components/site/cal-dialog";
import { whatsApp } from "@/components/site/links";

const NAV_ITEMS = [
  { label: "Speaking", hash: "#speaking" },
  { label: "Training", hash: "#training" },
  { label: "Hiring", hash: "#hiring" },
  { label: "About", hash: "#about" },
] as const;

/** How far back up the visitor goes before the bar returns. Less is a trackpad settling. */
const BACK = 140;

/** The bar takes its colours from the section under it, and hides on the way down. */
function useBar(fallback: "dark" | "light") {
  const [bar, setBar] = useState({ tone: fallback, ground: undefined as string | undefined, open: true, away: false });
  useEffect(() => {
    // The furthest point since the bar last came or went.
    let turn = window.scrollY;
    let away = false;
    const read = () => {
      // Safari reports positions past both ends while the page bounces.
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(end, 0));
      turn = away ? Math.max(turn, y) : Math.min(turn, y);
      if (away ? turn - y > BACK || y < 80 : y - turn > 12 && y > 240) {
        away = !away;
        turn = y;
      }
      // The last one, because a section can lie over the room before it.
      const under = [...document.querySelectorAll<HTMLElement>("[data-tone]")].reverse().find(
        (section) => {
          const box = section.getBoundingClientRect();
          return box.top <= 36 && box.bottom > 36;
        },
      );
      const tone = under ? (under.dataset.tone === "dark" ? "dark" : "light") : fallback;
      const ground = under?.dataset.ground;
      // Her film slides under the bar as it leaves, so the bar is solid there.
      const open =
        !!under &&
        "act" in under.dataset &&
        !(tone === "dark" && under.getBoundingClientRect().bottom < window.innerHeight * 0.92);
      setBar((was) => {
        return was.tone === tone && was.ground === ground && was.open === open && was.away === away
          ? was
          : { tone, ground, open, away };
      });
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [fallback]);
  return bar;
}

export function SiteNav() {
  const pathname = usePathname() || "/";
  const home = pathname === "/";
  const onJobs = pathname.startsWith("/jobs");
  const bar = useBar(home ? "dark" : "light");
  const { open } = useBookingModal();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const to = (hash: string) => (home ? hash : `/${hash}`);

  return (
    <>
      <nav
        id="navbar"
        aria-label="Main navigation" data-ink={bar.tone} data-ground={bar.ground}
        data-open={bar.open || undefined}
        data-away={bar.away || undefined}
      >
        <Link href={home ? "#hero" : "/"} className="nav-name">
          Yasmin Blasi
        </Link>
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.hash}>
              <Link href={to(item.hash)}>{item.label}</Link>
            </li>
          ))}
          <li>
            <Link href="/jobs/" aria-current={onJobs ? "page" : undefined}>
              Open roles
            </Link>
          </li>
        </ul>
        <button
          type="button"
          id="nav-book-a-call-desktop"
          className="btn"
          onClick={(event) => open(event.currentTarget)}
        >
          Book a call
        </button>
        <button
          ref={menuButton}
          type="button"
          className="nav-menu"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen(true)}
        >
          Menu
        </button>
      </nav>

      <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Content
            id="mobile-nav"
            className="menu"
            aria-describedby={undefined}
          >
            <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
            <DialogPrimitive.Close className="nav-menu">Close</DialogPrimitive.Close>
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.hash}>
                  <Link href={to(item.hash)} onClick={() => setMenuOpen(false)}>
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/jobs/" onClick={() => setMenuOpen(false)}>
                  Open roles
                </Link>
              </li>
            </ul>
            <div className="actions">
              <button
                type="button"
                id="nav-book-a-call-mobile"
                className="btn"
                onClick={() => {
                  setMenuOpen(false);
                  // Focus returns to the menu button when booking closes.
                  open(menuButton.current);
                }}
              >
                Book a call
              </button>
              <a
                id="nav-whatsapp-mobile"
                className="link"
                href={whatsApp()}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp me
              </a>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
