"use client";

import { useEffect, useRef } from "react";
import { withBasePath } from "@/lib/base-path";

/** Real versions of the site, photographed from its own history at 1440 by 900. */
const VERSIONS = [
  {
    file: "1-hello",
    when: "April 11, 2026, 7:19 pm",
    note: "The first version says hello in a chat bubble. The best line on the page is further down, in a small card.",
    alt: "First version of hirefound.com: the initials YB above a chat bubble, with buttons for people hiring and people looking for work.",
  },
  {
    file: "2-chat",
    when: "April 12, 2026",
    note: "A day later it goes dark, with a WhatsApp chat in the middle. The agency comes first and Yasmin sits in a circle.",
    alt: "Second version: a dark page with the name HireFound, a WhatsApp chat and a round portrait of Yasmin Blasi.",
  },
  {
    file: "3-found",
    when: "October 17, 2026",
    note: "Now it’s about her. She’s on stage in an armchair, but the photo is cropped so you’d hardly know.",
    alt: "Third version: You want a hire? We got you found, beside a photo of Yasmin Blasi on stage.",
  },
  {
    file: "4-ready",
    when: "December 26, 2026",
    note: "The same photo fills the screen. This time the armchair disappears into the dark.",
    alt: "Fourth version: I started before I was ready, over a large dark photo of Yasmin Blasi on stage.",
  },
  {
    file: "5-cover",
    when: "December 27, 2026, 12:24 am",
    note: "I cut her out of the background, and the chair comes along with her.",
    alt: "Fifth version: the words I speak in giant letters, with Yasmin Blasi cut out in her white armchair.",
  },
  {
    file: "6-take-a-seat",
    when: "3:51 pm, the same day",
    note: "Take a seat. Still the same photo, and now the chair is the whole idea. The bright one is yours.",
    alt: "The site today: Take a seat, with Yasmin Blasi in a white armchair above rows of pink chairs and one bright yellow chair.",
  },
] as const;
const LAST = VERSIONS.length - 1;

/**
 * A row of chairs and one lamp. The chair under the light shows its version of
 * the site on the screen above. Moving the lamp only changes transforms and
 * opacity, so the browser slides finished pictures and never redraws the page.
 */
export function Versions() {
  const list = useRef<HTMLOListElement>(null);
  const chairs = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const items = Array.from(list.current!.children) as HTMLElement[];
    const screens = items.map((item) => item.querySelector("img")!);
    const seats = Array.from(chairs.current!.children) as HTMLElement[];
    const lit = seats.map((seat) => seat.lastElementChild as HTMLElement);
    const lamp = light.current!;
    const range = input.current!;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let value = 0;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const show = (to: number) => {
      value = Math.max(0, Math.min(LAST, to));
      const now = Math.round(value);
      range.value = String(value);
      range.setAttribute("aria-valuetext", VERSIONS[now].when);
      // The light is as wide as the row, so one chair along is a sixth of itself.
      lamp.style.transform = `translate3d(${(value / VERSIONS.length) * 100}%, 0, 0)`;
      items.forEach((item, i) => {
        // Hold each version for most of its stretch and blend in the middle.
        if (i > 0) screens[i].style.opacity = String(Math.max(0, Math.min(1, (value - i + 0.7) / 0.4)));
        item.toggleAttribute("data-now", i === now);
        const glow = Math.max(0, 1 - Math.abs(value - i) * 1.25);
        lit[i].style.opacity = String(glow);
        seats[i].style.transform = `translate3d(0, ${glow * -5}%, 0)`;
      });
    };
    const glide = (to: number, ms: number, then?: () => void) => {
      cancelAnimationFrame(frame);
      if (still) return show(to);
      const from = value;
      let start = 0;
      const step = (time: number) => {
        start ||= time;
        const t = Math.min(1, (time - start) / ms);
        show(from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2));
        if (t < 1) frame = requestAnimationFrame(step);
        else then?.();
      };
      frame = requestAnimationFrame(step);
    };
    let taken = false;
    const takeOver = () => {
      taken = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };

    const events = new AbortController();
    const on = <K extends keyof HTMLElementEventMap>(name: K, act: (event: HTMLElementEventMap[K]) => void) =>
      range.addEventListener(name, act, { signal: events.signal });
    on("pointerdown", takeOver);
    on("input", () => {
      takeOver();
      show(Number(range.value));
    });
    on("change", () => glide(Math.round(value), 280));
    on("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
      const to = step ? Math.round(value) + step : { Home: 0, End: LAST }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      takeOver();
      glide(Math.max(0, Math.min(LAST, to)), 450);
    });

    show(0);
    // The lamp walks the row once when it is first in view. Any touch takes over.
    let seen: IntersectionObserver | undefined;
    if (!still && typeof IntersectionObserver !== "undefined") {
      const walk = (i: number) => {
        timer = setTimeout(() => glide(i, 650, i < LAST ? () => walk(i + 1) : undefined), i === 1 ? 1500 : 900);
      };
      seen = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          seen?.disconnect();
          // Every picture is ready before the lamp sets off, so none of them flashes.
          void Promise.allSettled(screens.map((screen) => screen.decode())).then(() => {
            if (!events.signal.aborted && !taken) walk(1);
          });
        },
        { threshold: 0.5 },
      );
      seen.observe(lamp);
    }
    return () => {
      takeOver();
      events.abort();
      seen?.disconnect();
    };
  }, []);

  return (
    <>
      <ol ref={list} className="making-versions">
        {VERSIONS.map(({ file, when, note, alt }, i) => (
          <li key={file} data-now={i === 0 || undefined}>
            <img
              src={withBasePath(`/assets/making/${file}.webp`)}
              alt={alt}
              width={1440}
              height={900}
              decoding="async"
              fetchPriority={i === 0 ? "high" : "low"}
            />
            <p>
              <strong>{when}</strong> {note}
            </p>
          </li>
        ))}
      </ol>
      <div className="making-row">
        <div ref={chairs} className="making-chairs" aria-hidden="true">
          {VERSIONS.map(({ file }, i) => (
            // The chair in the dark, and the same chair lit on top of it.
            <span key={file}>
              {["dark", "lit"].map((state) => (
                <img key={state} src={withBasePath(`/assets/making/chair-${i + 1}.webp`)} alt="" width={640} height={560} />
              ))}
            </span>
          ))}
        </div>
        <input ref={input} type="range" min={0} max={LAST} step="any" defaultValue={0} aria-label="Version of the site" />
        <div ref={light} className="making-light">
          <div className="making-beam" />
          <span className="making-lamp" />
        </div>
      </div>
    </>
  );
}
