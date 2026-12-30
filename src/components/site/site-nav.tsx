"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useBookingModal } from "@/components/site/cal-dialog";
import { whatsApp } from "@/components/site/links";
import { Seats, type Scene } from "@/components/site/seats";
import { OPEN_ROLES_ENABLED } from "@/lib/flags";

const JOBS = "/jobs/";
/** Each place on the site, with what is there and the chairs that stand for it in the menu. */
const ALL_NAV_ITEMS: { label: string; note: string; to: string; scene: Scene }[] = [
  { label: "Speaking", note: "My TEDx talk and podcast", to: "#speaking", scene: "lecture" },
  { label: "Training", note: "Workshops for your team", to: "#training", scene: "workshop" },
  { label: "Hiring", note: "Find the right person", to: "#hiring", scene: "assessment" },
  { label: "About", note: "My story so far", to: "#about", scene: "hers" },
  { label: "Open roles", note: "Jobs you can apply for", to: JOBS, scene: "recruitment" },
];
const NAV_ITEMS = OPEN_ROLES_ENABLED
  ? ALL_NAV_ITEMS
  : ALL_NAV_ITEMS.filter((item) => item.to !== JOBS);
/** After her story the page belongs to no link, so the chair goes back to her name. */
const STOPS = ["#speaking", "#training", "#hiring", "#about", "#your-seat"];

/** How far back up the visitor goes before the bar returns. Less is a trackpad settling. */
const BACK = 140;

/** The bar takes its colours from the section under it, and hides on the way down. */
function useBar(fallback: "dark" | "light", fallbackGround?: string) {
  const [bar, setBar] = useState({
    tone: fallback,
    ground: fallbackGround as string | undefined,
    open: !fallbackGround,
    away: false,
    at: "",
  });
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
      const at =
        STOPS.findLast((stop) => {
          const mark = document.querySelector(stop);
          return !!mark && mark.getBoundingClientRect().top <= window.innerHeight / 2;
        }) ?? "";
      setBar((was) => {
        return was.tone === tone && was.ground === ground && was.open === open && was.away === away && was.at === at
          ? was
          : { tone, ground, open, away, at };
      });
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [fallback, fallbackGround]);
  return bar;
}

function Chair() {
  return (
    <svg viewBox="0 0 48 38">
      <rect className="chair-back" x="7" width="34" height="34" rx="11" />
      <rect className="chair-front" x="9" y="26" width="30" height="10" />
      <rect className="chair-seat" x="11" y="18" width="26" height="11" rx="4" />
      <rect className="chair-arm" y="13" width="13" height="25" rx="6.5" />
      <rect className="chair-arm" x="35" y="13" width="13" height="25" rx="6.5" />
    </svg>
  );
}

/** The visitor's chair. It sits by her name, then under the link for where they are. */
function NavChair({ under }: { under: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const was = useRef(under);
  useLayoutEffect(() => {
    const chair = ref.current!;
    const bar = chair.parentElement!;
    const place = () => {
      const link = [...bar.querySelectorAll<HTMLElement>("li a")].find((a) => a.dataset.to === under);
      const spot = link?.offsetWidth ? link : bar.querySelector<HTMLElement>(".nav-name")!;
      const box = spot.getBoundingClientRect();
      const from = bar.getBoundingClientRect();
      const middle = box.top - from.top + box.height / 2;
      const [x, y] =
        spot === link
          ? [box.left + box.width / 2 - chair.offsetWidth / 2, middle + 14]
          : [box.right + 9, middle - chair.offsetHeight / 2 - 1];
      chair.style.translate = `${x - from.left}px ${y}px`;
      chair.dataset.placed = "";
    };
    // The first time it is simply there; after that it moves.
    if (was.current !== under) chair.dataset.moved = "";
    was.current = under;
    place();
    // The words change width once the typeface is in.
    const watch = new ResizeObserver(place);
    watch.observe(bar);
    bar.querySelectorAll("a").forEach((a) => watch.observe(a));
    return () => watch.disconnect();
  }, [under]);
  return (
    <span ref={ref} className="nav-chair" aria-hidden="true">
      {/* A new key, so it hops each time it moves. */}
      <Chair key={under} />
    </span>
  );
}

export function SiteNav() {
  const pathname = usePathname() || "/";
  const home = pathname === "/";
  const onJobs = pathname.startsWith("/jobs");
  const bar = useBar(home || onJobs ? "dark" : "light", onJobs ? "plum" : undefined);
  const { open } = useBookingModal();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [pointed, setPointed] = useState<string>();
  const at = home ? bar.at : onJobs ? JOBS : "";
  const link = (to: string) => ({
    href: home || to === JOBS ? to : `/${to}`,
    "aria-current": at === to ? (to === JOBS ? ("page" as const) : ("location" as const)) : undefined,
  });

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
        <ul
          onPointerLeave={() => setPointed(undefined)}
          onBlur={(event) => {
            if (
              !(event.relatedTarget instanceof Node) ||
              !event.currentTarget.contains(event.relatedTarget)
            ) {
              setPointed(undefined);
            }
          }}
        >
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <Link
                {...link(item.to)}
                data-to={item.to}
                onPointerEnter={() => setPointed(item.to)}
                onFocus={() => setPointed(item.to)}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <NavChair under={pointed ?? at} />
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
            <div className="menu-top">
              <span className="nav-name" aria-hidden="true">
                Yasmin Blasi <Chair />
              </span>
              <DialogPrimitive.Close className="nav-menu">Close</DialogPrimitive.Close>
            </div>
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link {...link(item.to)} onClick={() => setMenuOpen(false)}>
                    <span className="menu-say">
                      {item.label}
                      <small>{item.note}</small>
                    </span>
                    <Seats scene={item.scene} className={`menu-${item.scene}`} />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="actions menu-actions">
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
