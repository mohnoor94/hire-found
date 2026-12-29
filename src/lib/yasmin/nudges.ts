import type { Job } from "@/lib/jobs/types";
import { hasClosed, toClosingDay } from "@/lib/jobs/closing-date";
import { getRelativeTime } from "@/lib/jobs/display";

/**
 * The one question at the top of Yasmin's page, always about one of her roles:
 * it is about to close, it has been open for a while, or it is still hidden.
 */

const DAY_MS = 86_400_000;
const CLOSING_WITHIN_DAYS = 7;
const OPEN_LONG_AFTER_DAYS = 20;
const HIDDEN_FROM_DAYS = 1;
const HIDDEN_UNTIL_DAYS = 30;
const ASK_AGAIN_AFTER_DAYS = 14;
const MAX_QUESTIONS_A_DAY = 3;

export const EXTEND_BY_DAYS = 14;

export type Nudge =
  | { kind: "closing"; key: string; text: string; job: Job; closed: boolean }
  | { kind: "open-long"; key: string; text: string; job: Job }
  | { kind: "hidden"; key: string; text: string; job: Job };

/** What she already answered. `until` is when a question may come back. */
export type Answers = Record<string, { at: number; until: number | null }>;

/** Whole calendar days from `now` to `date`, whatever the time of day. */
function daysUntil(date: Date, now: Date): number {
  const a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const b = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((b - a) / DAY_MS);
}

export function formatDay(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}

function closingWords(date: Date, now: Date): string {
  const days = daysUntil(date, now);
  if (days === 0) return "closes today";
  if (days === 1) return "closes tomorrow";
  if (days < 7) {
    return `closes on ${date.toLocaleDateString("en-GB", { weekday: "long" })}`;
  }
  return `closes on ${formatDay(date)}`;
}

/** Two more weeks from the closing date, or from today if it already closed. */
export function extendedExpiry(job: Job, now: Date): Date {
  const from = Math.max(now.getTime(), job.expiresAt?.getTime() ?? 0);
  const next = new Date(from);
  next.setDate(next.getDate() + EXTEND_BY_DAYS);
  return next;
}

export function hiddenKey(jobId: string): string {
  return `hidden:${jobId}`;
}

/** Remember an answer. Closing dates are asked about once, the rest come back. */
export function answer(answers: Answers, key: string, now: Date): Answers {
  const until = key.startsWith("closing:")
    ? null
    : now.getTime() + ASK_AGAIN_AFTER_DAYS * DAY_MS;
  return { ...answers, [key]: { at: now.getTime(), until } };
}

/** Everything worth asking now, most pressing first. The page shows the first. */
export function getNudges(
  jobs: Job[],
  answers: Answers,
  now: Date,
): Nudge[] {
  const answered = (key: string) => {
    const given = answers[key];
    if (!given) return false;
    return given.until === null || given.until > now.getTime();
  };

  const open = jobs.filter((job) => job.isActive !== false);

  const closing: Nudge[] = open
    .filter(
      (job) =>
        job.expiresAt && daysUntil(job.expiresAt, now) <= CLOSING_WITHIN_DAYS,
    )
    .sort((a, b) => a.expiresAt!.getTime() - b.expiresAt!.getTime())
    .map((job) => {
      const expiresAt = job.expiresAt!;
      const closed = hasClosed(expiresAt, now);
      const title = job.title || "Untitled";
      return {
        kind: "closing",
        key: `closing:${job.id}:${expiresAt.getTime()}`,
        text: closed
          ? `${title} closed on ${formatDay(expiresAt)}, so it's off your site. Still looking?`
          : `${title} ${closingWords(expiresAt, now)}. Still looking?`,
        job,
        closed,
      };
    });

  const closingIds = new Set(
    closing.map((nudge) => (nudge.kind === "closing" ? nudge.job.id : "")),
  );

  // Never more than a few of these in one day, however many roles are open.
  const today = toClosingDay(now);
  const askedToday = new Set(
    Object.entries(answers)
      .filter(
        ([key, given]) =>
          !key.startsWith("closing:") &&
          toClosingDay(new Date(given.at)) === today,
      )
      .map(([key]) => key.slice(key.indexOf(":"))),
  ).size;
  const age = (job: Job) =>
    job.createdAt ? (now.getTime() - job.createdAt.getTime()) / DAY_MS : 0;

  const openLong: Nudge[] = open
    .filter(
      (job) => !closingIds.has(job.id) && age(job) >= OPEN_LONG_AFTER_DAYS,
    )
    .sort((a, b) => age(b) - age(a))
    .map((job) => ({
      kind: "open-long",
      key: `open-long:${job.id}`,
      text: `You posted ${job.title || "Untitled"} ${getRelativeTime(job.createdAt)}. Did you find the right person?`,
      job,
    }));

  const hidden: Nudge[] = jobs
    .filter(
      (job) =>
        job.isActive === false &&
        !hasClosed(job.expiresAt, now) &&
        age(job) >= HIDDEN_FROM_DAYS &&
        age(job) <= HIDDEN_UNTIL_DAYS,
    )
    .map((job) => ({
      kind: "hidden",
      key: hiddenKey(job.id),
      text: `${job.title || "Untitled"} is saved, but only you can see it. Ready to put it on your site?`,
      job,
    }));

  const waiting = [...openLong, ...hidden]
    .filter((nudge) => !answered(nudge.key))
    .slice(0, Math.max(0, MAX_QUESTIONS_A_DAY - askedToday));

  return [...closing.filter((nudge) => !answered(nudge.key)), ...waiting];
}

const STORAGE_KEY = "yasmin-space:answers";

export function loadAnswers(): Answers {
  try {
    const saved: unknown = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "{}",
    );
    return saved && typeof saved === "object" ? (saved as Answers) : {};
  } catch {
    return {};
  }
}

export function saveAnswers(answers: Answers): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  } catch {
    // Private windows can refuse storage. She is only asked again next time.
  }
}
