"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** The room from above. One dot is yours, one is hers. */
type Dot = readonly [x: number, y: number];
type Chapter = "speaking" | "training" | "hiring" | "about" | "yours";

const YOURS = 0;
const HERS = 1;
const DOTS = 14;
const dots = Array.from({ length: DOTS }, (_, i) => i);

const ROWS: Dot[] = [
  [24, 30], [24, 7],
  [9, 20], [19, 20], [29, 20], [39, 20],
  [4, 30], [14, 30], [34, 30], [44, 30],
  [9, 40], [19, 40], [29, 40], [39, 40],
];
const around = (place: number): Dot => {
  const angle = (place / DOTS) * Math.PI * 2 + Math.PI / 2;
  // Rounded, so the server and the browser write the same number.
  return [
    Math.round((24 + Math.cos(angle) * 19) * 10) / 10,
    Math.round((24 + Math.sin(angle) * 19) * 10) / 10,
  ];
};
/** You sit across the ring from her, and everyone else fills the gaps. */
const RING = dots.map((i) =>
  around(i === YOURS ? 0 : i === HERS ? DOTS / 2 : i <= DOTS / 2 ? i - 1 : i),
);

function place(chapter: Chapter, i: number): { at: Dot; size: number } {
  if (chapter === "speaking") return { at: ROWS[i], size: 1 };
  if (chapter === "training") return { at: RING[i], size: 1 };
  if (chapter === "hiring" && i <= HERS) return { at: [i === YOURS ? 35 : 13, 24], size: 2 };
  if (chapter === "about" && i === HERS) return { at: [24, 24], size: 2.6 };
  if (chapter === "yours" && i === YOURS) return { at: [24, 24], size: 2.6 };
  const [x, y] = RING[i];
  return { at: [24 + (x - 24) * 1.7, 24 + (y - 24) * 1.7], size: 0 };
}

const NEXT: Record<Chapter, { href: string; label: string } | null> = {
  speaking: { href: "#training", label: "Training" },
  training: { href: "#hiring", label: "Hiring" },
  hiring: { href: "#about", label: "About me" },
  about: { href: "#seat", label: "Your seat" },
  yours: null,
};

/** Keeps the visitor's chair in sight while they read, and leads to the next room. */
export function FloorPlan() {
  const [chapter, setChapter] = useState<Chapter>("speaking");
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const read = () => {
      const middle = window.innerHeight * 0.55;
      const here = [...document.querySelectorAll<HTMLElement>("[data-chapter]")].reverse().find((part) => {
        const box = part.getBoundingClientRect();
        return box.top <= middle && box.bottom > middle;
      });
      const now = here?.dataset.chapter as Chapter | undefined;
      if (now) setChapter(now);
      // Only while reading: otherwise the real room is on screen.
      setShown(Boolean(here) && !("act" in here!.dataset));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const next = NEXT[chapter];
  return (
    <Link
      href={next?.href ?? "#seat"}
      className="plan"
      data-shown={shown || undefined}
      aria-hidden={!shown}
      tabIndex={shown ? undefined : -1}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        {dots.map((i) => {
          const { at, size } = place(chapter, i);
          return (
            <rect
              key={i}
              x={-3}
              y={-3}
              width={6}
              height={6}
              rx={1.8}
              data-who={i === YOURS ? "yours" : i === HERS ? "hers" : undefined}
              style={{ transform: `translate(${at[0]}px, ${at[1]}px) scale(${size})` }}
            />
          );
        })}
      </svg>
      <span>
        Next: <strong>{next?.label ?? "Your seat"}</strong>
      </span>
    </Link>
  );
}
