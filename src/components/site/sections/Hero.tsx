"use client";

import Link from "next/link";
import { useBookingModal } from "@/components/site/cal-dialog";
import { withBasePath } from "@/lib/base-path";

/** Three covers, one for each thing she does. Each slides over the last. */
const COVERS = [
  {
    id: "hero",
    field: "blush",
    say: "I speak.",
    more: "On TEDx, on panels and on TV, I say the honest things about work.",
    action: "Invite me to speak",
    see: { label: "Watch my TEDx talk", href: "#talk" },
    image: "cut-speak",
    size: [1500, 1377],
    alt: "Yasmin Blasi on stage, chin on her hand, laughing at something someone said",
  },
  {
    id: "i-train",
    field: "burgundy",
    say: "I train.",
    more: "Teams, managers and new graduates. We practise out loud, until it feels normal.",
    action: "Plan a workshop",
    see: { label: "What we practise", href: "#training" },
    image: "cut-train",
    size: [604, 1156],
    alt: "Yasmin Blasi in a cream blazer, holding her certificate, with a badge that says Speaker",
  },
  {
    id: "i-recruit",
    field: "honey",
    say: "I recruit.",
    more: "With HireFound, my boutique agency for Jordan and the GCC.",
    action: "Tell me who you need",
    see: { label: "See open roles", href: "/jobs/" },
    image: "cut-recruit",
    size: [753, 771],
    alt: "Portrait of Yasmin Blasi, founder of HireFound",
  },
] as const;

export function Hero() {
  const { open } = useBookingModal();

  return (
    <div className="s-covers">
      {COVERS.map((cover, index) => {
        const first = index === 0;
        const Say = first ? "h1" : "h2";
        return (
          <section
            key={cover.id}
            id={cover.id}
            data-field={cover.field}
            data-chapter=""
            className="s-cover"
          >
            <Say className="s-cover-say">
              {first ? <span className="sr-only">Yasmin Blasi. </span> : null}
              {cover.say}
            </Say>
            <img
              src={withBasePath(`/assets/yasmin/${cover.image}.webp`)}
              alt={cover.alt}
              width={cover.size[0]}
              height={cover.size[1]}
              fetchPriority={first ? "high" : undefined}
              decoding="async"
            />
            {first ? (
              <p className="s-cover-name">
                <span>Hi, I’m Yasmin.</span>{" "}
                <span className="yb-hand" lang="ar" dir="rtl">
                  ياسمين
                </span>
              </p>
            ) : null}
            <div className="s-cover-more">
              <p className="yb-lead">{cover.more}</p>
              <div className="yb-actions">
                <button
                  type="button"
                  id={`${cover.id}-book`}
                  className="yb-btn"
                  onClick={(e) => open(e.currentTarget)}
                >
                  {cover.action}
                </button>
                <Link
                  id={`${cover.id}-see`}
                  href={cover.see.href}
                  className="yb-link"
                >
                  {cover.see.label}
                </Link>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
