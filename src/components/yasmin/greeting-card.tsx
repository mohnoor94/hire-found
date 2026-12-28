"use client";

import { useState } from "react";
import type { User } from "firebase/auth";
import { Plus } from "lucide-react";
import { withBasePath } from "@/lib/base-path";
import {
  formatAtelierDate,
  getArabicGreeting,
  pickGreeting,
} from "@/lib/yasmin/greeting";
import { YasminOracleNote } from "./yasmin-oracle-note";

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
  const arabicGreeting = getArabicGreeting();
  const todayLabel = formatAtelierDate();

  const draftCount =
    typeof activeJobsCount === "number" && typeof totalJobsCount === "number"
      ? Math.max(0, totalJobsCount - activeJobsCount)
      : 0;

  const statusLine =
    typeof activeJobsCount !== "number"
      ? content.subtitleText
      : activeJobsCount === 0
        ? "Every seat is taken. The room on /jobs is quiet."
        : draftCount > 0
          ? `${activeJobsCount === 1 ? "1 seat open on /jobs" : `${activeJobsCount} seats open on /jobs`}, and ${draftCount} waiting backstage.`
          : `${activeJobsCount === 1 ? "1 seat open on /jobs" : `${activeJobsCount} seats open on /jobs`}.`;

  return (
    <div className="flex min-w-0 flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p
            className="text-base font-medium text-[#dcf25a] sm:text-lg"
            lang="ar"
            dir="rtl"
          >
            {arabicGreeting}
          </p>
          <span className="text-sm text-[#f6dbe4]/85">{todayLabel}</span>
        </div>

        <h1 className="mt-3 text-[clamp(2.15rem,3.6vw,3.15rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-[#fffafb]">
          {content.greeting}
        </h1>

        <p className="mt-3.5 max-w-[44ch] text-base leading-relaxed text-[#f6dbe4]">
          {statusLine}
        </p>

        {onNewJob ? (
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={onNewJob}
              title="Press N to put out a new chair"
              className="ys-btn"
              aria-label="Create new job post"
              aria-keyshortcuts="N"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Put out a new chair</span>
              <kbd
                className="hidden rounded border border-[#3d0a26]/25 bg-[#3d0a26]/8 px-1.5 py-0.5 font-sans text-[11px] leading-none font-semibold text-[#3d0a26] sm:inline-block"
                aria-hidden="true"
              >
                N
              </kbd>
            </button>

            <a
              href={withBasePath("/jobs/")}
              target="_blank"
              rel="noopener noreferrer"
              className="ys-link text-[#fffafb]"
            >
              Open /jobs
            </a>
          </div>
        ) : null}
      </div>

      <YasminOracleNote variant="dark" />
    </div>
  );
}

export default GreetingCard;
