"use client";

import { useRef, useState, type CSSProperties } from "react";
import type { Job } from "@/lib/jobs/types";
import { withBasePath } from "@/lib/base-path";
import { getDaylight } from "@/lib/yasmin/greeting";
import {
  answerNudge,
  extendedExpiry,
  formatDay,
  getNudges,
  loadAnswers,
  saveAnswers,
  type Nudge,
} from "@/lib/yasmin/nudges";

type HerRoomProps = {
  jobs: Job[];
  now: Date;
  /** False until the roles have loaded, so the page never says "nothing" too soon. */
  ready: boolean;
  /** Both resolve to false when the change could not be saved. */
  onExtend: (job: Job, expiresAt: Date) => Promise<boolean>;
  onFound: (job: Job) => Promise<boolean>;
};

function quietLine(openCount: number): string {
  if (openCount === 0) return "No roles are open, and nothing needs you today.";
  return openCount === 1
    ? "1 role is open on your site, and nothing needs you today."
    : `${openCount} roles are open on your site, and nothing needs you today.`;
}

/** The first screen: Yasmin in her armchair, the light of the hour, one question. */
export function HerRoom({ jobs, now, ready, onExtend, onFound }: HerRoomProps) {
  const [answers, setAnswers] = useState(loadAnswers);
  const [reply, setReply] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const lineRef = useRef<HTMLParagraphElement>(null);

  const { greeting, sun } = getDaylight(now);
  const nudge = ready ? getNudges(jobs, answers, now)[0] : undefined;
  const openCount = jobs.filter(
    (job) =>
      job.isActive !== false && !(job.expiresAt && job.expiresAt < now),
  ).length;

  function finish(answered: Nudge, nextReply: string | null) {
    const next = answerNudge(answers, answered, new Date());
    setAnswers(next);
    saveAnswers(next);
    setReply(nextReply);
    setFailed(false);
    // The buttons she pressed are gone, so the next line takes the focus.
    lineRef.current?.focus({ preventScroll: true });
  }

  async function save(
    answered: Nudge,
    change: Promise<boolean>,
    nextReply: string,
  ) {
    setSaving(true);
    setFailed(false);
    const saved = await change;
    setSaving(false);
    if (saved) finish(answered, nextReply);
    else setFailed(true);
  }

  let line = "";
  if (nudge) line = nudge.text;
  else if (ready) {
    line = reply ? "Nothing else needs you today." : quietLine(openCount);
  }

  return (
    <section
      aria-label="Yasmin's room"
      className="ys-room"
      style={{ "--sun": sun } as CSSProperties}
    >
      <div className="ys-room-inner">
        <div className="ys-window" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>

        <div className="ys-room-words">
          <h1>
            <span>{greeting},</span> <span>Yasmin.</span>
          </h1>

          <div className="ys-nudge">
            <p ref={lineRef} tabIndex={-1} aria-live="polite">
              <span key={nudge?.key ?? "quiet"} className="ys-nudge-in">
                {reply ? `${reply} ` : ""}
                {line}
              </span>
            </p>

            {nudge ? (
              <div key={nudge.key} className="ys-nudge-acts ys-nudge-in">
                {nudge.kind === "date" ? (
                  <a
                    className="ys-room-btn"
                    href={nudge.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {nudge.link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
                {nudge.kind === "closing" ? (
                  <button
                    type="button"
                    className="ys-room-btn"
                    disabled={saving}
                    onClick={() => {
                      const until = extendedExpiry(nudge.job, new Date());
                      void save(
                        nudge,
                        onExtend(nudge.job, until),
                        `Done. It's open until ${formatDay(until)}.`,
                      );
                    }}
                  >
                    {nudge.closed
                      ? "Open it for two more weeks"
                      : "Keep it open two more weeks"}
                  </button>
                ) : null}
                {nudge.kind === "open-long" ? (
                  <button
                    type="button"
                    className="ys-room-btn"
                    disabled={saving}
                    onClick={() =>
                      void save(
                        nudge,
                        onFound(nudge.job),
                        "Lovely. That role is off your site now.",
                      )
                    }
                  >
                    Yes, I found them
                  </button>
                ) : null}

                <button
                  type="button"
                  className="ys-room-link"
                  disabled={saving}
                  onClick={() => finish(nudge, null)}
                >
                  {nudge.kind === "date"
                    ? "Next"
                    : nudge.kind === "open-long"
                      ? "Still looking"
                      : nudge.closed
                        ? "Leave it closed"
                        : "Let it close"}
                </button>
              </div>
            ) : null}

            {failed ? (
              <p role="alert" className="ys-nudge-failed">
                That didn&apos;t save. Check your connection and try again.
              </p>
            ) : null}
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="ys-her"
          src={withBasePath("/assets/yasmin/armchair.webp")}
          alt=""
          width={1500}
          height={1377}
          fetchPriority="high"
        />
      </div>
    </section>
  );
}

export default HerRoom;
