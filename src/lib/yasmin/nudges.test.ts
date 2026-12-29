import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Job } from "@/lib/jobs/types";
import {
  answerNudge,
  extendedExpiry,
  getNudges,
  loadAnswers,
  saveAnswers,
  type Answers,
} from "./nudges";

const NOW = new Date(2026, 11, 29, 10, 0);
const daysFromNow = (days: number) =>
  new Date(2026, 11, 29 + days, 10, 0);

function job(id: string, over: Partial<Job> = {}): Job {
  return {
    id,
    title: `Role ${id}`,
    slug: id,
    category: "tech",
    location: "Jordan",
    employmentType: "full-time",
    createdAt: daysFromNow(-2),
    updatedAt: null,
    expiresAt: null,
    isActive: true,
    ...over,
  };
}

const texts = (jobs: Job[], answers: Answers = {}, now = NOW) =>
  getNudges(jobs, answers, now, []).map((nudge) => nudge.text);

describe("getNudges", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("stays quiet for fresh roles and hidden roles", () => {
    expect(
      texts([
        job("a"),
        job("b", {
          isActive: false,
          createdAt: daysFromNow(-90),
          expiresAt: daysFromNow(1),
        }),
      ]),
    ).toEqual([]);
  });

  it("shows her own date on that day only, before the roles", () => {
    const dates = [
      { day: "2026-12-29", text: "Big day.", link: { label: "Go", href: "#" } },
    ];
    const jobs = [job("a", { expiresAt: daysFromNow(1) })];
    expect(getNudges(jobs, {}, NOW, dates).map((n) => n.kind)).toEqual([
      "date",
      "closing",
    ]);
    expect(getNudges([], {}, daysFromNow(1), dates)).toEqual([]);
  });

  it("says when a role closes in plain words, soonest first", () => {
    expect(
      texts([
        job("week", { expiresAt: daysFromNow(7) }),
        job("later", { expiresAt: daysFromNow(8) }),
        job("sunday", { expiresAt: daysFromNow(5) }),
        job("tomorrow", { expiresAt: daysFromNow(1) }),
        job("today", { expiresAt: new Date(2026, 11, 29, 18) }),
        job("past", { expiresAt: daysFromNow(-3) }),
      ]),
    ).toEqual([
      "Role past closed on 26 December, so it's off your site. Still looking?",
      "Role today closes today. Still looking?",
      "Role tomorrow closes tomorrow. Still looking?",
      "Role sunday closes on Sunday. Still looking?",
      "Role week closes on 5 January. Still looking?",
    ]);
  });

  it("asks about roles open for 20 days or more, and never twice about one role", () => {
    expect(
      texts([
        job("a", { createdAt: daysFromNow(-20) }),
        job("b", { createdAt: daysFromNow(-19) }),
        job("c", {
          createdAt: daysFromNow(-40),
          expiresAt: daysFromNow(1),
        }),
      ]),
    ).toEqual([
      "Role c closes tomorrow. Still looking?",
      "You posted Role a 20 days ago. Did you find the right person?",
    ]);
  });

  it("asks at most three of those a day, then again after two weeks", () => {
    const jobs = ["a", "b", "c", "d", "e"].map((id) =>
      job(id, { createdAt: daysFromNow(-30) }),
    );
    let answers: Answers = {};
    let asked = 0;
    for (;;) {
      const next = getNudges(jobs, answers, NOW, [])[0];
      if (!next) break;
      answers = answerNudge(answers, next, NOW);
      asked += 1;
    }
    expect(asked).toBe(3);
    expect(getNudges(jobs, answers, daysFromNow(1), [])).toHaveLength(2);
    expect(getNudges(jobs, answers, daysFromNow(15), [])).toHaveLength(3);
  });

  it("does not bring back a role she let close, unless its date changes", () => {
    const closing = job("a", { expiresAt: daysFromNow(2) });
    const answers = answerNudge(
      {},
      getNudges([closing], {}, NOW, [])[0]!,
      NOW,
    );
    expect(texts([closing], answers)).toEqual([]);
    expect(texts([closing], answers, daysFromNow(30))).toEqual([]);
    expect(
      texts([{ ...closing, expiresAt: daysFromNow(4) }], answers),
    ).toHaveLength(1);
  });
});

describe("extendedExpiry", () => {
  it("adds two weeks to a coming date, or to today once it has passed", () => {
    expect(extendedExpiry(job("a", { expiresAt: daysFromNow(5) }), NOW)).toEqual(
      daysFromNow(19),
    );
    expect(
      extendedExpiry(job("a", { expiresAt: daysFromNow(-5) }), NOW),
    ).toEqual(daysFromNow(14));
  });
});

describe("saved answers", () => {
  it("survives a reload and ignores broken storage", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
      },
    });
    saveAnswers({ a: { at: 1, until: null } });
    expect(loadAnswers()).toEqual({ a: { at: 1, until: null } });
    store.set("yasmin-space:answers", "{not json");
    expect(loadAnswers()).toEqual({});
    vi.unstubAllGlobals();
  });
});
