"use client";

import { useState } from "react";
import type { User } from "firebase/auth";
import { Plus, Sun } from "lucide-react";
import { withBasePath } from "@/lib/base-path";
import {
  formatAtelierDate,
  getTimeOfDayMood,
  pickGreeting,
} from "@/lib/yasmin/greeting";

export interface GreetingCardProps {
  /** Kept optional for caller compatibility; this studio always speaks directly to Yasmin. */
  user?:
    | User
    | {
        uid?: string;
        displayName?: string | null;
        email?: string | null;
        photoURL?: string | null;
      };
  activeJobsCount?: number;
  totalJobsCount?: number;
  onNewJob?: () => void;
}

export function GreetingCard({
  activeJobsCount,
  totalJobsCount,
  onNewJob,
}: GreetingCardProps) {
  const [content] = useState(() => pickGreeting("Yasmin"));
  const todayLabel = formatAtelierDate();
  const mood = getTimeOfDayMood();

  const draftCount =
    typeof activeJobsCount === "number" && typeof totalJobsCount === "number"
      ? Math.max(0, totalJobsCount - activeJobsCount)
      : 0;

  const statusLine =
    typeof activeJobsCount !== "number"
      ? content.subtitleText
      : activeJobsCount === 0
        ? "Every seat is taken. The room on /jobs is resting quietly today."
        : draftCount > 0
          ? `${activeJobsCount === 1 ? "1 seat open on /jobs" : `${activeJobsCount} seats open on /jobs`}, and ${draftCount} waiting backstage until you are ready.`
          : `${activeJobsCount === 1 ? "1 seat open on /jobs" : `${activeJobsCount} seats open on /jobs`}, welcoming the right people in.`;

  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex items-center gap-3.5 sm:gap-4">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-[#ffb48a] ring-2 ring-[#ffb48a]/65 ring-offset-2 ring-offset-[#fcece3] sm:size-16">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath("/assets/yasmin/armchair.webp")}
            alt="Yasmin Blasi smiling"
            width={64}
            height={64}
            className="size-full scale-115 object-cover object-top"
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span className="text-sm font-semibold text-[#583045]">
            {todayLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#f7dce4]/85 px-2.5 py-0.5 text-xs font-semibold text-[#8c2458]">
            <Sun className="size-3" aria-hidden="true" />
            <span>{mood.label}</span>
          </span>
        </div>
      </div>

      <h1 className="mt-5 text-[clamp(2rem,3.4vw,3rem)] leading-[1.06] font-semibold tracking-[-0.04em] text-[#3d0a26]">
        {content.greeting}
      </h1>

      <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-[#583045]">
        {statusLine}
      </p>

      {onNewJob ? (
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="button"
            onClick={onNewJob}
            title="Press N to put out a new chair"
            className="ys-btn-plum min-h-12 px-6 text-[0.9375rem]"
            aria-label="Create new job post"
            aria-keyshortcuts="N"
          >
            <Plus className="size-4 text-[#dcf25a]" aria-hidden="true" />
            <span>Put out a new chair</span>
            <kbd
              className="hidden rounded border border-[#dcf25a]/35 bg-[#fff8f3]/10 px-1.5 py-0.5 font-sans text-[11px] leading-none font-semibold text-[#dcf25a] sm:inline-block"
              aria-hidden="true"
            >
              N
            </kbd>
          </button>

          <a
            href={withBasePath("/jobs/")}
            target="_blank"
            rel="noopener noreferrer"
            className="ys-link ys-link-on-light"
          >
            Open /jobs
          </a>
        </div>
      ) : null}
    </div>
  );
}

export default GreetingCard;
