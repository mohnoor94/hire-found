import { describe, expect, it } from "vitest";
import {
  containsArabic,
  truncateText,
  getRelativeTime,
  getCategories,
  filterByCategory,
  formatRichText,
  categoryLabel,
  resolveApplyChannels,
  safeContactEmail,
  safeWhatsAppNumber,
  sanitizeRichHtml,
} from "./display";

describe("containsArabic", () => {
  it("returns false for empty/null", () => {
    expect(containsArabic("")).toBe(false);
    expect(containsArabic(null)).toBe(false);
    expect(containsArabic(undefined)).toBe(false);
  });

  it("detects Arabic characters", () => {
    expect(containsArabic("مرحبا")).toBe(true);
    expect(containsArabic("Hello مرحبا")).toBe(true);
    expect(containsArabic("Hello")).toBe(false);
  });
});

describe("truncateText", () => {
  it("returns original when within limit", () => {
    expect(truncateText("hello", 10)).toBe("hello");
    expect(truncateText("", 10)).toBe("");
  });

  it("truncates with ellipsis", () => {
    expect(truncateText("abcdefghij", 5)).toBe("abcd…");
  });
});

describe("getRelativeTime", () => {
  it("returns empty for missing timestamp", () => {
    expect(getRelativeTime(null)).toBe("");
    expect(getRelativeTime(undefined)).toBe("");
  });

  it("formats recent times", () => {
    expect(getRelativeTime(new Date())).toBe("just now");
    expect(
      getRelativeTime(new Date(Date.now() - 5 * 60 * 1000)),
    ).toBe("5 minutes ago");
  });
});

describe("getCategories / filterByCategory", () => {
  const jobs = [
    { category: "tech" },
    { category: "hospitality" },
    { category: "tech" },
    { category: "" },
  ];

  it("extracts distinct categories", () => {
    expect(getCategories(jobs)).toEqual(["tech", "hospitality"]);
    expect(getCategories(null)).toEqual([]);
  });

  it("filters by category or returns all", () => {
    expect(filterByCategory(jobs, "all")).toHaveLength(4);
    expect(filterByCategory(jobs, "tech")).toHaveLength(2);
    expect(filterByCategory(null, "tech")).toEqual([]);
  });
});

describe("categoryLabel", () => {
  it("capitalizes category", () => {
    expect(categoryLabel("tech")).toBe("Tech");
    expect(categoryLabel(undefined)).toBe("Other");
  });
});

describe("formatRichText", () => {
  it("passes through HTML", () => {
    expect(formatRichText("<p>Hi</p>")).toBe("<p>Hi</p>");
  });

  it("formats plain paragraphs and bold", () => {
    expect(formatRichText("Hello **world**")).toBe(
      "<p>Hello <strong>world</strong></p>",
    );
  });

  it("formats bullet lists", () => {
    const html = formatRichText("- one\n- two");
    expect(html).toContain("<ul");
    expect(html).toContain("<li>one</li>");
    expect(html).toContain("<li>two</li>");
  });

  it("returns empty for blank", () => {
    expect(formatRichText("")).toBe("");
    expect(formatRichText(null)).toBe("");
  });

  it("strips script, img, and svg payloads from rich HTML", () => {
    const out = formatRichText(
      '<p>Hello</p><script>alert(1)</script><img src=x onerror=alert(1)><svg onload=alert(1)><text>x</text></svg>',
    );
    expect(out).toBe("<p>Hello</p>");
    expect(out).not.toContain("script");
    expect(out).not.toContain("alert");
    expect(out).not.toContain("onerror");
    expect(out).not.toContain("svg");
  });

  it("strips inline event handlers and style from allowed tags", () => {
    expect(
      sanitizeRichHtml('<p onclick="alert(1)" style="color:red">Hi</p>'),
    ).toBe("<p>Hi</p>");
  });

  it("neutralizes javascript: and data: links while keeping safe links", () => {
    const badJs = sanitizeRichHtml('<a href="javascript:alert(1)">Click</a>');
    expect(badJs).toBe("<a>Click</a>");

    const badData = sanitizeRichHtml(
      '<a href="data:text/html,<script>alert(1)</script>">Bad</a>',
    );
    expect(badData).toBe("<a>Bad</a>");

    const goodHttps = sanitizeRichHtml(
      '<a href="https://example.com" target="_blank">Site</a>',
    );
    expect(goodHttps).toContain('href="https://example.com/"');
    expect(goodHttps).toContain('target="_blank"');
    expect(goodHttps).toContain('rel="noopener noreferrer"');

    const goodMail = sanitizeRichHtml(
      '<a href="mailto:yasmin@hirefound.com">Email</a>',
    );
    expect(goodMail).toContain('href="mailto:yasmin@hirefound.com"');
    expect(goodMail).toContain('rel="noopener noreferrer"');

    expect(sanitizeRichHtml('<a href="tel:+962793001043">Call</a>')).toContain(
      'href="tel:+962793001043"',
    );
  });

  it("preserves safe formatting tags and dir/lang attributes", () => {
    const input =
      '<h2 dir="rtl" lang="ar">مرحبا</h2><h3>Role</h3><ul><li><strong>One</strong></li></ul><ol><li><em>Two</em></li></ol><p><u>Three</u><br>Four</p>';
    const out = sanitizeRichHtml(input);
    expect(out).toContain('<h2 dir="rtl" lang="ar">مرحبا</h2>');
    expect(out).toContain("<h3>Role</h3>");
    expect(out).toContain("<ul><li><strong>One</strong></li></ul>");
    expect(out).toContain("<ol><li><em>Two</em></li></ol>");
    expect(out).toContain("<p><u>Three</u><br>Four</p>");
  });
});

describe("resolveApplyChannels", () => {
  it("rejects malformed tallyFormId values", () => {
    expect(resolveApplyChannels({ tallyFormId: "../evil?x=1" }).hasTally).toBe(
      false,
    );
    expect(resolveApplyChannels({ tallyFormId: "abc/def" }).hasTally).toBe(
      false,
    );
    expect(resolveApplyChannels({ tallyFormId: "wM4x9B_1-2" }).hasTally).toBe(
      true,
    );
  });
});

describe("safeWhatsAppNumber / safeContactEmail", () => {
  it("strips formatting from valid WhatsApp numbers and falls back on invalid inputs", () => {
    expect(safeWhatsAppNumber("+962 79-300-1043")).toBe("962793001043");
    expect(safeWhatsAppNumber("123")).toBe("962793001043");
    expect(safeWhatsAppNumber("../evil")).toBe("962793001043");
    expect(safeWhatsAppNumber(undefined)).toBe("962793001043");
  });

  it("keeps valid contact emails and falls back on invalid or injected values", () => {
    expect(safeContactEmail(" jobs@hirefound.com ")).toBe("jobs@hirefound.com");
    expect(safeContactEmail("bad\r\nBcc:evil@example.com")).toBe(
      "yasmin@hirefound.com",
    );
    expect(safeContactEmail("not-an-email")).toBe("yasmin@hirefound.com");
    expect(safeContactEmail(null)).toBe("yasmin@hirefound.com");
  });
});
