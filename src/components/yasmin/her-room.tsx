"use client";

import { useRef, useState, type CSSProperties } from "react";
import type { Job } from "@/lib/jobs/types";
import { hasClosed } from "@/lib/jobs/closing-date";
import { withBasePath } from "@/lib/base-path";
import { getDaylight } from "@/lib/yasmin/greeting";
import { NOTES, noteOfTheDay } from "@/lib/yasmin/notes";
import {
  extendedExpiry,
  formatDay,
  getNudges,
  type Answers,
  type Nudge,
} from "@/lib/yasmin/nudges";

type HerRoomProps = {
  jobs: Job[];
  now: Date;
  /** False until the roles have loaded, so nothing is said about them too soon. */
  ready: boolean;
  answers: Answers;
  onAnswer: (key: string) => void;
  /** Both resolve to false when the change could not be saved. */
  onExtend: (job: Job, expiresAt: Date) => Promise<boolean>;
  onShow: (job: Job, visible: boolean) => Promise<boolean>;
  onNewJob: () => void;
};

/** What each answer says and does. */
function choices(
  nudge: Nudge,
  { onExtend, onShow }: Pick<HerRoomProps, "onExtend" | "onShow">,
) {
  const { job } = nudge;
  if (nudge.kind === "closing") {
    const until = extendedExpiry(job, new Date());
    return {
      yes: nudge.closed
        ? "Open it for two more weeks"
        : "Keep it open two more weeks",
      act: () => onExtend(job, until),
      done: `Done. It's open until ${formatDay(until)}.`,
      no: nudge.closed ? "Leave it closed" : "Let it close",
      left: nudge.closed ? "Okay, it stays closed." : "Okay, it closes on time.",
    };
  }
  if (nudge.kind === "hidden") {
    return {
      yes: "Put it on my site",
      act: () => onShow(job, true),
      done: "It's on your site. May the right person find it soon.",
      no: "Not yet",
      left: "Okay, it stays hidden.",
    };
  }
  return {
    yes: "Yes, I found them",
    act: () => onShow(job, false),
    done: "Lovely, one more person placed. The role is off your site now.",
    no: "Still looking",
    left: "Okay, we'll ask again in two weeks.",
  };
}

/** The first screen: Yasmin in her armchair, a kind word, one question. */
export function HerRoom({
  jobs,
  now,
  ready,
  answers,
  onAnswer,
  onExtend,
  onShow,
  onNewJob,
}: HerRoomProps) {
  const [note, setNote] = useState(() => noteOfTheDay(now));
  const [reply, setReply] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const askRef = useRef<HTMLDivElement>(null);

  const { greeting, sun } = getDaylight(now);
  const nudge = ready ? getNudges(jobs, answers, now)[0] : undefined;
  const choice = nudge ? choices(nudge, { onExtend, onShow }) : null;
  const nothingOpen =
    ready &&
    !jobs.some((job) => job.isActive !== false && !hasClosed(job.expiresAt, now));
  const invite = !nudge && !reply && nothingOpen;

  function finish(key: string, nextReply: string) {
    onAnswer(key);
    setReply(nextReply);
    setFailed(false);
    // The buttons she pressed are gone, so the card takes the focus.
    askRef.current?.focus({ preventScroll: true });
  }

  async function accept() {
    if (!nudge || !choice) return;
    setSaving(true);
    setFailed(false);
    const saved = await choice.act();
    setSaving(false);
    if (saved) finish(nudge.key, choice.done);
    else setFailed(true);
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

          <div className="ys-kind">
            <p aria-live="polite">
              <span key={note} className="ys-in">
                {NOTES[note]}
              </span>
            </p>
            <button
              type="button"
              className="ys-room-link"
              onClick={() => setNote((note + 1) % NOTES.length)}
            >
              Another one
            </button>
          </div>

          {nudge || reply || invite ? (
            <div ref={askRef} tabIndex={-1} className="ys-ask" aria-live="polite">
              {reply ? (
                <p key={reply} className="ys-ask-reply ys-in">
                  {reply}
                </p>
              ) : null}
              {nudge && choice ? (
                <div key={nudge.key} className="ys-in">
                  <p>{nudge.text}</p>
                  <div className="ys-ask-acts">
                    <button
                      type="button"
                      className="ys-room-btn"
                      disabled={saving}
                      onClick={() => void accept()}
                    >
                      {choice.yes}
                    </button>
                    <button
                      type="button"
                      className="ys-room-link"
                      disabled={saving}
                      onClick={() => finish(nudge.key, choice.left)}
                    >
                      {choice.no}
                    </button>
                  </div>
                </div>
              ) : null}
              {invite ? (
                <div className="ys-in">
                  <p>Who are you looking for next?</p>
                  <div className="ys-ask-acts">
                    <button
                      type="button"
                      className="ys-room-btn"
                      onClick={onNewJob}
                    >
                      Add a role
                    </button>
                  </div>
                </div>
              ) : null}
              {failed ? (
                <p role="alert" className="ys-ask-failed">
                  That didn&apos;t save. Check your connection and try again.
                </p>
              ) : null}
            </div>
          ) : null}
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
