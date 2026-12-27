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

/** The bar takes its colours from the section under it, and hides on the way down. */
function useBar(fallback: "dark" | "light") {
  const [bar, setBar] = useState({ tone: fallback, open: true, away: false });
  useEffect(() => {
    let last = window.scrollY;
    const read = () => {
      const y = window.scrollY;
      const under = [...document.querySelectorAll<HTMLElement>("[data-tone]")].find(
        (section) => {
          const box = section.getBoundingClientRect();
          return box.top <= 36 && box.bottom > 36;
        },
      );
      const tone = under ? (under.dataset.tone === "dark" ? "dark" : "light") : fallback;
      const open = under ? "act" in under.dataset : false;
      // The words of a room scroll under the bar as it leaves.
      const leaving =
        open && under!.getBoundingClientRect().bottom < window.innerHeight * 0.92;
      const moved = Math.abs(y - last) > 6;
      setBar((was) => {
        const away = leaving || (moved ? y > last && y > 240 : was.away);
        return was.tone === tone && was.open === open && was.away === away
          ? was
          : { tone, open, away };
      });
      if (moved) last = y;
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
        aria-label="Main navigation" data-ink={bar.tone}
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
