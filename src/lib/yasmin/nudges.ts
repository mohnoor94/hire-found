import type { Job } from "@/lib/jobs/types";
import { getRelativeTime } from "@/lib/jobs/display";

/**
 * The one question at the top of Yasmin's page. Every nudge comes from a real
 * date: one of hers, or one on a role. When none are left, the page says so.
 */

const DAY_MS = 86_400_000;
const CLOSING_WITHIN_DAYS = 7;
const OPEN_LONG_AFTER_DAYS = 20;
const ASK_AGAIN_AFTER_DAYS = 14;
const MAX_QUESTIONS_A_DAY = 3;

export const EXTEND_BY_DAYS = 14;

/** Her own dates, as year-month-day. Each shows on that day only. */
export type HerDate = {
  day: string;
  text: string;
  link: { label: string; href: string };
};

export const HER_DATES: readonly HerDate[] = [
  {
    day: "2026-12-29",
    text: "You're live on E-NAS Studio today. The roles can wait.",
    link: {
      label: "Open the stream",
      href: "https://www.youtube.com/watch?v=oLgGZoHtVV0",
    },
  },
];

export type Nudge =
  | { kind: "date"; key: string; text: string; link: HerDate["link"] }
  | { kind: "closing"; key: string; text: string; job: Job; closed: boolean }
  | { kind: "open-long"; key: string; text: string; job: Job };

/** What she already answered. `until` is when a question may come back. */
export type Answers = Record<string, { at: number; until: number | null }>;

function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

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

export function answerNudge(answers: Answers, nudge: Nudge, now: Date): Answers {
  const until =
    nudge.kind === "open-long"
      ? now.getTime() + ASK_AGAIN_AFTER_DAYS * DAY_MS
      : null;
  return { ...answers, [nudge.key]: { at: now.getTime(), until } };
}

/** Everything worth asking now, most pressing first. The page shows the first. */
export function getNudges(
  jobs: Job[],
  answers: Answers,
  now: Date,
  herDates: readonly HerDate[] = HER_DATES,
): Nudge[] {
  const answered = (key: string) => {
    const answer = answers[key];
    if (!answer) return false;
    return answer.until === null || answer.until > now.getTime();
  };

  const today = dayKey(now);
  const dates: Nudge[] = herDates
    .filter((date) => date.day === today)
    .map((date) => ({
      kind: "date",
      key: `date:${date.day}`,
      text: date.text,
      link: date.link,
    }));

  const open = jobs.filter((job) => job.isActive !== false);

  const closing: Nudge[] = open
    .filter(
      (job) =>
        job.expiresAt && daysUntil(job.expiresAt, now) <= CLOSING_WITHIN_DAYS,
    )
    .sort((a, b) => a.expiresAt!.getTime() - b.expiresAt!.getTime())
    .map((job) => {
      const expiresAt = job.expiresAt!;
      const closed = expiresAt.getTime() < now.getTime();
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
  const askedToday = Object.entries(answers).filter(
    ([key, answer]) =>
      key.startsWith("open-long:") && dayKey(new Date(answer.at)) === today,
  ).length;

  const openLong: Nudge[] = open
    .filter(
      (job) =>
        !closingIds.has(job.id) &&
        job.createdAt &&
        now.getTime() - job.createdAt.getTime() >= OPEN_LONG_AFTER_DAYS * DAY_MS,
    )
    .sort((a, b) => a.createdAt!.getTime() - b.createdAt!.getTime())
    .map((job) => ({
      kind: "open-long" as const,
      key: `open-long:${job.id}`,
      text: `You posted ${job.title || "Untitled"} ${getRelativeTime(job.createdAt)}. Did you find the right person?`,
      job,
    }))
    .filter((nudge) => !answered(nudge.key))
    .slice(0, Math.max(0, MAX_QUESTIONS_A_DAY - askedToday));

  return [...dates, ...closing, ...openLong].filter(
    (nudge) => !answered(nudge.key),
  );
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
