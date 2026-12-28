"use client";

import { useEffect, useRef, useState } from "react";

export interface CelebrationButterflyProps {
  show: boolean;
  onComplete?: () => void;
}

type RisingChairConfig = {
  id: string;
  back: string;
  seat: string;
  front: string;
  arm: string;
  size: number;
  left: string;
  bottom: string;
  animationClass: string;
};

const RISING_CHAIRS: RisingChairConfig[] = [
  {
    id: "chair-citron",
    back: "#dcf25a",
    seat: "#eefc92",
    front: "#9fb32c",
    arm: "#c4db40",
    size: 46,
    left: "26%",
    bottom: "10%",
    animationClass: "ys-celebrate-rise-a",
  },
  {
    id: "chair-apricot",
    back: "#ffb48a",
    seat: "#ffd0b5",
    front: "#c97a52",
    arm: "#ea9a6f",
    size: 40,
    left: "48%",
    bottom: "6%",
    animationClass: "ys-celebrate-rise-b",
  },
  {
    id: "chair-blush",
    back: "#f6dbe4",
    seat: "#fff0f5",
    front: "#b88496",
    arm: "#dfb3c2",
    size: 42,
    left: "68%",
    bottom: "12%",
    animationClass: "ys-celebrate-rise-a",
  },
];

type SparkConfig = {
  id: string;
  color: string;
  size: number;
  left: string;
  bottom: string;
  delay: string;
  duration: string;
};

const SPARKS: SparkConfig[] = [
  { id: "spark-1", color: "#dcf25a", size: 16, left: "24%", bottom: "28%", delay: "0.25s", duration: "0.9s" },
  { id: "spark-2", color: "#ffb48a", size: 14, left: "35%", bottom: "42%", delay: "0.5s", duration: "1.0s" },
  { id: "spark-3", color: "#f6dbe4", size: 18, left: "48%", bottom: "34%", delay: "0.35s", duration: "1.0s" },
  { id: "spark-4", color: "#dcf25a", size: 12, left: "58%", bottom: "50%", delay: "0.65s", duration: "0.9s" },
  { id: "spark-5", color: "#8c2458", size: 15, left: "66%", bottom: "38%", delay: "0.45s", duration: "1.0s" },
  { id: "spark-6", color: "#ffb48a", size: 16, left: "42%", bottom: "60%", delay: "0.85s", duration: "0.9s" },
  { id: "spark-7", color: "#dcf25a", size: 18, left: "62%", bottom: "62%", delay: "0.95s", duration: "1.0s" },
];

function BrandChairGlyph({
  back,
  seat,
  front,
  arm,
  size,
}: Omit<RisingChairConfig, "id" | "left" | "bottom" | "animationClass">) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.8)}
      viewBox="0 0 48 38"
      aria-hidden="true"
    >
      <rect x="7" width="34" height="34" rx="11" fill={back} />
      <rect x="9" y="26" width="30" height="10" fill={front} />
      <rect x="11" y="18" width="26" height="11" rx="4" fill={seat} />
      <rect y="13" width="13" height="25" rx="6.5" fill={arm} />
      <rect x="35" y="13" width="13" height="25" rx="6.5" fill={arm} />
    </svg>
  );
}

function FourPointSpark({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M 12 1 Q 12 12 1 12 Q 12 12 12 23 Q 12 12 23 12 Q 12 12 12 1 Z"
        fill={color}
      />
    </svg>
  );
}

export function CelebrationButterfly({
  show,
  onComplete,
}: CelebrationButterflyProps) {
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handler);
      return () => mediaQuery.removeEventListener("change", handler);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handler);
      return () => mediaQuery.removeListener(handler);
    }
  }, []);

  useEffect(() => {
    if (!show) return;

    if (prefersReducedMotion) {
      onCompleteRef.current?.();
      return;
    }

    const timer = setTimeout(() => {
      onCompleteRef.current?.();
    }, 2200);

    return () => clearTimeout(timer);
  }, [show, prefersReducedMotion]);

  if (!show || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="celebration-butterflies-root pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {RISING_CHAIRS.map((chair) => (
        <div
          key={chair.id}
          className={`absolute ${chair.animationClass}`}
          style={{ left: chair.left, bottom: chair.bottom }}
        >
          <BrandChairGlyph
            back={chair.back}
            seat={chair.seat}
            front={chair.front}
            arm={chair.arm}
            size={chair.size}
          />
        </div>
      ))}

      {SPARKS.map((spark) => (
        <div
          key={spark.id}
          className="ys-celebrate-spark absolute"
          style={{
            left: spark.left,
            bottom: spark.bottom,
            animationDuration: spark.duration,
            animationDelay: spark.delay,
          }}
        >
          <FourPointSpark color={spark.color} size={spark.size} />
        </div>
      ))}
    </div>
  );
}

export default CelebrationButterfly;
