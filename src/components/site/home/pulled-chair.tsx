"use client";

import { useEffect, useRef } from "react";
import { withBasePath } from "@/lib/base-path";

/** Frames in chair-turn.webp: the first faces the visitor, the last a film. */
const FRAMES = 16;
/** Under this width the videos are stacked, and the chair keeps its place. */
const FOLLOWS = "(min-width: 700px)";

type Pose = { x: number; y: number; size: number; turn: number };
const HOME: Pose = { x: 0, y: 0, size: 1, turn: 0 };
const KEYS = ["x", "y", "size", "turn"] as const;
/** Close enough to call it still. */
const REST: Pose = { x: 0.3, y: 0.3, size: 0.002, turn: 0.01 };

/** Where something rests on the page, whatever is still fading in or moving. */
function rest(el: HTMLElement) {
  let left = 0;
  let top = 0;
  for (let at: HTMLElement | null = el; at; at = at.offsetParent as HTMLElement | null) {
    left += at.offsetLeft;
    top += at.offsetTop;
  }
  return { left, top, width: el.offsetWidth, height: el.offsetHeight };
}

/**
 * The visitor's chair. It pulls up beside the headline, then sits in front of
 * whichever film is playing. It is on a spring, so it can change its mind on
 * the way. `beside` is the id of the card to sit at.
 */
export function PulledChair({ beside }: { beside: string | null }) {
  const slot = useRef<HTMLSpanElement>(null);
  const goTo = useRef<(card: string | null) => void>(() => {});

  useEffect(() => {
    const home = slot.current;
    const chair = home?.firstElementChild as HTMLElement | undefined;
    const strip = chair?.firstElementChild as HTMLElement | undefined;
    if (!home || !chair || !strip) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const wide = window.matchMedia(FOLLOWS);
    const now = { ...HOME };
    const speed: Pose = { x: 0, y: 0, size: 0, turn: 0 };
    let target = HOME;
    let card: string | null = null;
    let last = 0;
    let frame = 0;

    /** The free corner under the card's film, next to its title. */
    const seat = (): Pose => {
      const film = card && wide.matches ? document.getElementById(card)?.firstElementChild : null;
      if (!film) return HOME;
      const from = rest(home);
      const to = rest(film as HTMLElement);
      const width = Math.min(from.width, Math.max(84, to.width * 0.24));
      return {
        x: to.left + to.width - width - from.left,
        y: to.top + to.height + 2 - from.top,
        size: width / from.width,
        turn: 1,
      };
    };
    const draw = () => {
      // It leans back as it is pulled along.
      const lean = Math.max(-7, Math.min(7, speed.x * 0.006));
      chair.style.transform = `translate(${now.x}px, ${now.y}px) scale(${now.size}) rotate(${lean}deg)`;
      const at = Math.round(Math.min(1, Math.max(0, now.turn)) * (FRAMES - 1));
      strip.style.transform = `translateX(${(-100 * at) / FRAMES}%)`;
    };
    const step = (time: number) => {
      // Small fixed steps keep the spring steady on a slow phone.
      let left = Math.min(0.05, (time - last) / 1000);
      last = time;
      while (left > 0) {
        const dt = Math.min(left, 0.008);
        for (const key of KEYS) {
          speed[key] += ((target[key] - now[key]) * 40 - speed[key] * 9) * dt;
          now[key] += speed[key] * dt;
        }
        left -= dt;
      }
      const still = KEYS.every(
        (key) => Math.abs(target[key] - now[key]) < REST[key] && Math.abs(speed[key]) < REST[key] * 10,
      );
      if (still) {
        Object.assign(now, target);
        Object.assign(speed, { x: 0, y: 0, size: 0, turn: 0 });
      }
      draw();
      frame = still ? 0 : requestAnimationFrame(step);
    };
    const move = () => {
      target = seat();
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    // It waits outside, side on, until the headline is read.
    let arrived = home.getBoundingClientRect().top < window.innerHeight * 0.8;
    let watch: IntersectionObserver | undefined;
    if (!arrived) {
      now.x = window.innerWidth - home.getBoundingClientRect().left;
      now.turn = 0.5;
      draw();
      watch = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
          arrived = true;
          watch?.disconnect();
          move();
        },
        { rootMargin: "0px 0px -18% 0px" },
      );
      watch.observe(home);
    }

    const onResize = () => {
      if (!arrived) return;
      // The page moved under it, so it goes straight to its place.
      target = seat();
      Object.assign(now, target);
      draw();
    };
    window.addEventListener("resize", onResize);
    goTo.current = (next) => {
      card = next;
      if (arrived) move();
    };

    return () => {
      cancelAnimationFrame(frame);
      watch?.disconnect();
      window.removeEventListener("resize", onResize);
      goTo.current = () => {};
    };
  }, []);

  useEffect(() => goTo.current(beside), [beside]);

  return (
    <span ref={slot} className="pulled" aria-hidden="true">
      <span>
        <img
          src={withBasePath("/assets/yasmin/chair-turn.webp")}
          alt=""
          width={480 * FRAMES}
          height={360}
          loading="lazy"
          decoding="async"
        />
      </span>
    </span>
  );
}
