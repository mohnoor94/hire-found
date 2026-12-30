"use client";

import { useScrollReveal } from "@/hooks/use-scroll-reveal";

/** Brings in each `.reveal-on-scroll` inside it as the visitor gets there. */
export function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useScrollReveal<HTMLDivElement>({ staggerMs: 80 });
  return <div ref={ref}>{children}</div>;
}
