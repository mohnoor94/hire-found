import { describe, expect, it } from "vitest";
import { ALLOWED_EMAILS, isEmailAllowed } from "@/lib/yasmin/auth";
import {
  CELEBRATION_TOASTS,
  DAILY_AFFIRMATIONS,
  GREETING_TEMPLATES,
  SUBTITLES,
  extractFirstName,
  formatAtelierDate,
  getArabicGreeting,
  getCelebrationToast,
  getContextualGreetings,
  getGreeting,
  getTimeOfDayMood,
  pickAffirmation,
  pickGreeting,
  splitTrailingEmoji,
  truncateUserIdentifier,
} from "@/lib/yasmin/greeting";
import { formatCategoryLabel, formatEmploymentType } from "@/lib/yasmin/labels";
import { normalizeEditorHtml } from "@/lib/yasmin/editor-html";

const EMOJI_PATTERN = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

describe("admin allowlist", () => {
  it("includes both planned admin emails", () => {
    expect(ALLOWED_EMAILS).toContain("moh.noor94@gmail.com");
    expect(ALLOWED_EMAILS).toContain("yasmin@hirefound.com");
  });

  it("matches emails case-insensitively", () => {
    expect(isEmailAllowed("Moh.Noor94@Gmail.com")).toBe(true);
    expect(isEmailAllowed("YASMIN@HIREFOUND.COM")).toBe(true);
    expect(isEmailAllowed("stranger@example.com")).toBe(false);
    expect(isEmailAllowed(null)).toBe(false);
    expect(isEmailAllowed("")).toBe(false);
  });
});

describe("greeting helpers", () => {
  it("extracts first name with Yasmin fallback", () => {
    expect(extractFirstName("Yasmin Blasi")).toBe("Yasmin");
    expect(extractFirstName("")).toBe("Yasmin");
    expect(extractFirstName(null)).toBe("Yasmin");
  });

  it("returns time-of-day greetings", () => {
    expect(getGreeting(8)).toBe("Good morning");
    expect(getGreeting(14)).toBe("Good afternoon");
    expect(getGreeting(20)).toBe("Good evening");
    expect(getGreeting(2)).toBe("Good evening");
  });

  it("returns authentic Jordanian Arabic greeting by time of day", () => {
    expect(getArabicGreeting(new Date("2026-10-10T08:00:00"))).toBe(
      "صباح الخير يا ياسمين",
    );
    expect(getArabicGreeting(new Date("2026-10-10T14:00:00"))).toBe(
      "يعطيكِ العافية يا ياسمين",
    );
    expect(getArabicGreeting(new Date("2026-10-10T21:00:00"))).toBe(
      "مساء الخير يا ياسمين",
    );
  });

  it("maps dates to sanctuary time-of-day moods", () => {
    expect(getTimeOfDayMood(new Date("2026-10-10T08:30:00"))).toEqual({
      mood: "morning",
      label: "Morning light",
    });
    expect(getTimeOfDayMood(new Date("2026-10-10T14:00:00"))).toEqual({
      mood: "afternoon",
      label: "Afternoon glow",
    });
    expect(getTimeOfDayMood(new Date("2026-10-10T21:15:00"))).toEqual({
      mood: "evening",
      label: "Evening calm",
    });
  });

  it("splits trailing emoji from subtitles", () => {
    const { text, emoji } = splitTrailingEmoji("Ready to hire");
    expect(text).toBe("Ready to hire");
    expect(emoji).toBe("");
  });

  it("truncates long user identifiers", () => {
    expect(
      truncateUserIdentifier({
        displayName: "A very long display name that exceeds thirty",
      }),
    ).toMatch(/…$/);
    expect(truncateUserIdentifier({ email: "short@example.com" })).toBe(
      "short@example.com",
    );
  });

  it("picks a greeting with controlled randomness", () => {
    const result = pickGreeting("Noor", () => 0);
    expect(result.greeting).toContain("Noor");
    expect(result.subtitle.length).toBeGreaterThan(0);
  });

  it("keeps all copy free of emojis and em dashes", () => {
    for (const template of GREETING_TEMPLATES) {
      const value = template("Yasmin");
      expect(value).not.toContain("—");
      expect(value).not.toContain("&mdash;");
      expect(value).not.toMatch(EMOJI_PATTERN);
    }

    for (const line of SUBTITLES) {
      expect(line).not.toContain("—");
      expect(line).not.toContain("&mdash;");
      expect(line).not.toMatch(EMOJI_PATTERN);
    }

    for (const affirmation of DAILY_AFFIRMATIONS) {
      expect(affirmation).not.toContain("—");
      expect(affirmation).not.toContain("&mdash;");
      expect(affirmation).not.toMatch(EMOJI_PATTERN);
    }

    for (const toast of [
      ...CELEBRATION_TOASTS.create,
      ...CELEBRATION_TOASTS.activate,
    ]) {
      expect(toast).not.toContain("—");
      expect(toast).not.toContain("&mdash;");
      expect(toast).not.toMatch(EMOJI_PATTERN);
    }
  });

  it("picks affirmations and celebration toasts cleanly", () => {
    expect(pickAffirmation(() => 0).length).toBeGreaterThan(10);
    expect(getCelebrationToast("create", () => 0)).toBeTruthy();
    expect(getCelebrationToast("activate", () => 0)).toBeTruthy();
  });

  it("generates contextual greetings across day and hour without emojis", () => {
    const morningSunday = new Date("2026-10-11T09:00:00");
    const templates = getContextualGreetings(morningSunday);
    expect(templates.length).toBeGreaterThan(0);
    const greetingText = templates[0]!("Yasmin");
    expect(greetingText).toContain("Yasmin");
    expect(greetingText).not.toContain("—");
    expect(greetingText).not.toMatch(EMOJI_PATTERN);
  });

  it("formats atelier date cleanly without em dashes", () => {
    const testDate = new Date("2026-10-10T12:00:00");
    const formatted = formatAtelierDate(testDate);
    expect(formatted).toContain("October");
    expect(formatted).not.toContain("—");
  });
});

describe("admin labels", () => {
  it("formats known categories", () => {
    expect(formatCategoryLabel("fnb")).toBe("F&B");
    expect(formatCategoryLabel("customer-service")).toBe("Customer Service");
  });

  it("formats employment types", () => {
    expect(formatEmploymentType("full-time")).toBe("Full Time");
  });
});

describe("tiptap html normalize", () => {
  it("collapses empty editor shells", () => {
    expect(normalizeEditorHtml("<p></p>")).toBe("");
    expect(normalizeEditorHtml("<p><br></p>")).toBe("");
    expect(normalizeEditorHtml("<p>Hello</p>")).toBe("<p>Hello</p>");
  });

  it("preserves existing Quill-style HTML content", () => {
    const quillHtml =
      "<h2>Role</h2><p>Join our <strong>team</strong></p><ul><li>One</li></ul>";
    expect(normalizeEditorHtml(quillHtml)).toBe(quillHtml);
  });
});
