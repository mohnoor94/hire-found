"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { MenuIcon, XIcon } from "lucide-react";
import { useBookingModal } from "@/components/site/cal-dialog";
import { whatsApp } from "@/components/site/links";

const SECTIONS = [
  { label: "My story", id: "story" },
  { label: "Listen", id: "talk" },
  { label: "Work with me", id: "work" },
] as const;

/** Out of the way while you read down, back as soon as you look up. */
function useNavPosition() {
  const [position, setPosition] = useState({ away: false, raised: false });

  useEffect(() => {
    let last = window.scrollY;
    const read = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      const next = { away: y > last && y > 120, raised: y > 120 };
      last = y;
      setPosition((now) =>
        now.away === next.away && now.raised === next.raised ? now : next,
      );
    };
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  return position;
}

/** The bar takes the light of the chapter passing under it. */
function useChapter(initial: string) {
  const [chapter, setChapter] = useState<{ field: string; id: string | null }>({
    field: initial,
    id: null,
  });

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sections = document.querySelectorAll<HTMLElement>(
      "main[data-chapter], main [data-chapter], footer[data-field]",
    );
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          setChapter({ field: el.dataset.field ?? initial, id: el.id || null });
        }
      },
      { rootMargin: "-36px 0px -94% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [initial]);

  return chapter;
}

export function SiteNav() {
  const pathname = usePathname() || "/";
  const onHomepage = pathname === "/" || pathname === "";
  const onJobs = pathname === "/jobs" || pathname.startsWith("/jobs/");
  const { open } = useBookingModal();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const chapter = useChapter(onHomepage ? "night" : "day");
  const position = useNavPosition();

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
        data-field={chapter.field}
        data-away={position.away}
        data-raised={position.raised}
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
                  onHomepage && chapter.id === id ? "location" : undefined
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
              Say hello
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
              Say hello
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
            data-field="night"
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
                Say hello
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
