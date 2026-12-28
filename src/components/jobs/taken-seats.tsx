"use client";

import { useEffect, useRef, useState } from "react";

const TAKEN_CHAIRS = [
  { label: "Seat 1", tone: "blush", surprise: false },
  { label: "Seat 2", tone: "apricot", surprise: false },
  { label: "Seat 3", tone: "berry", surprise: false },
  { label: "Seat 4", tone: "blush", surprise: false },
  { label: "Seat 5", tone: "paper", surprise: true },
] as const;

const HOLD_MS = 1800;

type TakenSeatsProps = {
  onActiveChange?: (index: number | null) => void;
};

/**
 * Playful textless row of 5 sculpted armchairs for the "Every seat is taken."
 * empty state. Supports desktop mouse hover/focus and mobile tap or thumb-slide
 * ripple. Neighbors lean gently away, and the 5th chair turns citron on touch.
 */
export function TakenSeats({ onActiveChange }: TakenSeatsProps) {
  const [active, setActive] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTouchIdxRef = useRef<number | null>(null);
  const onActiveChangeRef = useRef(onActiveChange);

  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  }, [onActiveChange]);

  useEffect(() => {
    onActiveChangeRef.current?.(active);
  }, [active]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function clearHold() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function nudge(idx: number, autoRelease = false) {
    clearHold();
    setActive(idx);
    if (autoRelease) {
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setActive((current) => (current === idx ? null : current));
      }, HOLD_MS);
    }
  }

  function settle(idx: number) {
    if (timerRef.current) return;
    setActive((current) => (current === idx ? null : current));
  }

  function handleTouchMove(event: React.TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    if (!touch || typeof document === "undefined") return;
    const hit = document.elementFromPoint(touch.clientX, touch.clientY);
    const btn = hit?.closest<HTMLElement>("[data-taken-idx]");
    if (!btn) return;
    const idx = Number(btn.dataset.takenIdx);
    if (Number.isNaN(idx) || idx === lastTouchIdxRef.current) return;
    lastTouchIdxRef.current = idx;
    nudge(idx, true);
  }

  function handleTouchEnd() {
    lastTouchIdxRef.current = null;
  }

  return (
    <div
      className="taken-seats-wrap"
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="taken-seats" role="group" aria-label="Taken seats">
        {TAKEN_CHAIRS.map((chair, idx) => {
          const isActive = active === idx;
          const nudgeDir =
            active !== null && !isActive
              ? idx === active - 1
                ? "left"
                : idx === active + 1
                  ? "right"
                  : undefined
              : undefined;

          return (
            <button
              key={chair.label}
              type="button"
              data-taken-idx={idx}
              data-taken-tone={chair.tone}
              data-surprise={chair.surprise || undefined}
              data-active={isActive || undefined}
              data-nudge={nudgeDir}
              className="taken-chair"
              style={{ "--t-i": idx } as React.CSSProperties}
              aria-label={chair.label}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") nudge(idx, false);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") settle(idx);
              }}
              onFocus={() => nudge(idx, false)}
              onBlur={() => settle(idx)}
              onClick={() => nudge(idx, true)}
            >
              <svg viewBox="0 0 180 220" aria-hidden="true">
                <ellipse className="taken-shadow" cx="90" cy="204" rx="68" ry="12" />
                <g className="taken-body">
                  <rect className="taken-back" x="18" y="6" width="144" height="184" rx="44" />
                  <rect className="taken-front" x="36" y="132" width="108" height="64" />
                  <rect className="taken-cushion" x="44" y="110" width="92" height="48" rx="16" />
                  <rect className="taken-arm" x="0" y="84" width="46" height="116" rx="23" />
                  <rect className="taken-arm" x="134" y="84" width="46" height="116" rx="23" />
                </g>
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}
