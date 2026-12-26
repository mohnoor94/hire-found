"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { MenuIcon, XIcon } from "lucide-react";
import { useBookingModal } from "@/components/site/cal-dialog";
import { whatsApp } from "@/components/site/links";

const SECTIONS = [
  { label: "Speaking", id: "speaking" },
  { label: "Training", id: "training" },
  { label: "My story", id: "story" },
  { label: "Hiring", id: "hiring" },
] as const;

/** Which part of the page is under the bar. */
function useCurrentSection(initial: string) {
  const [current, setCurrent] = useState<{
    id: string | null;
    field: string;
  }>({ id: null, field: initial });

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sections = document.querySelectorAll<HTMLElement>(
      "main [data-chapter], footer[data-field]",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          setCurrent({
            id: el.id || el.closest("section")?.id || null,
            field: el.dataset.field ?? "linen",
          });
        }
      },
      { rootMargin: "-38px 0px -94% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return current;
}

export function SiteNav() {
  const pathname = usePathname() || "/";
  const onHomepage = pathname === "/" || pathname === "";
  const onJobs = pathname === "/jobs" || pathname.startsWith("/jobs/");
  const { open } = useBookingModal();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const current = useCurrentSection(onHomepage ? "blush" : "linen");

  const sectionHref = (id: string) => (onHomepage ? `#${id}` : `/#${id}`);
  const homeLabel = onHomepage
    ? "Yasmin Blasi, go to top"
    : "Yasmin Blasi, go to homepage";

  return (
    <>
      <nav
        id="navbar"
        aria-label="Main navigation"
        className="yb-nav"
        data-field={current.field}
      >
        <div className="yb-nav-row">
          <Link
            href={onHomepage ? "#hero" : "/"}
            className="yb-wordmark"
            aria-label={homeLabel}
          >
            Yasmin Blasi
          </Link>

          <div className="yb-nav-links">
            {SECTIONS.map(({ label, id }) => (
              <Link
                key={id}
                href={sectionHref(id)}
                aria-current={
                  onHomepage && current.id === id ? "location" : undefined
                }
              >
                {label}
              </Link>
            ))}
            <Link href="/jobs/" aria-current={onJobs ? "page" : undefined}>
              Open roles
            </Link>
            <button
              type="button"
              id="nav-book-a-call-desktop"
              className="yb-btn"
              data-size="nav"
              onClick={(e) => open(e.currentTarget)}
            >
              Book a call
            </button>
          </div>

          <div className="yb-nav-compact">
            <button
              type="button"
              id="nav-book-compact"
              className="yb-btn"
              data-size="nav"
              onClick={(e) => open(e.currentTarget)}
            >
              Book a call
            </button>
            <button
              ref={menuButtonRef}
              type="button"
              className="yb-menu-btn"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <MenuIcon className="size-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </nav>

      <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Content
            id="mobile-nav"
            data-field="linen"
            aria-describedby={undefined}
            className="yb-sheet data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 duration-200"
          >
            <DialogPrimitive.Title className="sr-only">
              Menu
            </DialogPrimitive.Title>
            <div className="yb-sheet-top">
              <span className="yb-wordmark" aria-hidden="true">
                Yasmin Blasi
              </span>
              <DialogPrimitive.Close asChild>
                <button
                  type="button"
                  className="yb-menu-btn"
                  aria-label="Close menu"
                >
                  <XIcon className="size-6" aria-hidden="true" />
                </button>
              </DialogPrimitive.Close>
            </div>

            <ul>
              {SECTIONS.map(({ label, id }) => (
                <li key={id}>
                  <Link
                    href={sectionHref(id)}
                    onClick={() => setMenuOpen(false)}
                  >
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/jobs/" onClick={() => setMenuOpen(false)}>
                  Open roles
                </Link>
              </li>
            </ul>

            <div className="yb-sheet-foot">
              <button
                type="button"
                id="nav-book-a-call-mobile"
                className="yb-btn"
                onClick={() => {
                  setMenuOpen(false);
                  // Return focus to the menu button when booking closes.
                  open(menuButtonRef.current);
                }}
              >
                Book a call
              </button>
              <a
                id="nav-whatsapp-mobile"
                href={whatsApp()}
                target="_blank"
                rel="noopener noreferrer"
                className="yb-link"
              >
                Chat on WhatsApp
              </a>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
