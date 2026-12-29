import { describe, expect, it } from "vitest";
import { ALLOWED_EMAILS, isEmailAllowed } from "@/lib/yasmin/auth";
import {
  CELEBRATION_TOASTS,
  getCelebrationToast,
  getDaylight,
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
  it("greets by the time of day and moves the sun from sunrise to sunset", () => {
    const at = (hour: number, minute = 0) =>
      getDaylight(new Date(2026, 9, 10, hour, minute));
    expect(at(5)).toEqual({ time: "morning", greeting: "Good morning", sun: 0 });
    expect(at(11, 59).time).toBe("morning");
    expect(at(11)).toMatchObject({ time: "morning", sun: 0.5 });
    expect(at(14)).toMatchObject({ greeting: "Good afternoon", sun: 0.75 });
    expect(at(17).time).toBe("evening");
    expect(at(2).greeting).toBe("Good evening");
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

  it("keeps celebration copy free of emojis and em dashes", () => {
    for (const toast of [
      ...CELEBRATION_TOASTS.create,
      ...CELEBRATION_TOASTS.activate,
    ]) {
      expect(toast).not.toContain("—");
      expect(toast).not.toContain("&mdash;");
      expect(toast).not.toMatch(EMOJI_PATTERN);
    }
    expect(getCelebrationToast("create", () => 0)).toBeTruthy();
    expect(getCelebrationToast("activate", () => 0)).toBeTruthy();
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
