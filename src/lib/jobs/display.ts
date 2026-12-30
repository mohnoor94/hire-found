import { DEFAULTS, type Job } from "./types";

/**
 * Display helpers shared by public job list/detail UIs.
 * Behavior matches js/jobs.js.
 */

export type ResolvedApplyChannels = {
  hasTally: boolean;
  hasWhatsApp: boolean;
  hasEmail: boolean;
  hasBooking: boolean;
  bookingUrl: string;
};

export const TALLY_FORM_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

export function safeWhatsAppNumber(raw: string | undefined | null): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  return /^\d{7,15}$/.test(digits) ? digits : DEFAULTS.whatsApp;
}

export function safeContactEmail(raw: string | undefined | null): string {
  const trimmed = raw?.trim() ?? "";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : DEFAULTS.email;
}

/**
 * Resolves enabled apply channels for a listing with backward-compatible defaults.
 * WhatsApp and Email default ON; Call booking defaults OFF.
 * Guarantees at least one fallback channel (Email) is enabled.
 */
export function resolveApplyChannels(
  job: Pick<
    Job,
    "tallyFormId" | "allowWhatsApp" | "allowEmail" | "allowBooking" | "bookingLink"
  >,
): ResolvedApplyChannels {
  const hasTally = TALLY_FORM_ID_PATTERN.test(job.tallyFormId?.trim() ?? "");
  const hasWhatsApp = job.allowWhatsApp !== false;
  let hasEmail = job.allowEmail !== false;
  const hasBooking = job.allowBooking === true;
  const bookingUrl = job.bookingLink?.trim() || DEFAULTS.calLink;

  if (!hasTally && !hasWhatsApp && !hasEmail && !hasBooking) {
    hasEmail = true;
  }

  return { hasTally, hasWhatsApp, hasEmail, hasBooking, bookingUrl };
}

export const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  hospitality: { bg: "bg-primary/10", text: "text-primary" },
  tech: { bg: "bg-blue-50", text: "text-blue-700" },
  fnb: { bg: "bg-amber-50", text: "text-amber-700" },
  aviation: { bg: "bg-indigo-50", text: "text-indigo-700" },
  other: { bg: "bg-gray-100", text: "text-gray-600" },
};

export function containsArabic(text: string | undefined | null): boolean {
  if (!text) return false;
  return /[\u0600-\u06FF]/.test(text);
}

export function truncateText(
  text: string | undefined | null,
  maxLength: number,
): string {
  if (!text || text.length <= maxLength) return text || "";
  return text.slice(0, maxLength - 1) + "…";
}

export function isRecentJob(
  timestamp: Date | null | undefined,
  days = 7,
): boolean {
  if (!timestamp) return false;
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  const diffMs = Date.now() - date.getTime();
  return diffMs >= 0 && diffMs <= days * 86_400_000;
}

export function getRelativeTime(
  timestamp: Date | null | undefined,
): string {
  if (!timestamp) return "";

  const now = new Date();
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSeconds < 60) return "just now";
  if (diffMinutes === 1) return "1 minute ago";
  if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
  if (diffHours === 1) return "1 hour ago";
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays === 1) return "1 day ago";
  if (diffDays < 30) return `${diffDays} days ago`;
  if (diffMonths === 1) return "1 month ago";
  if (diffMonths < 12) return `${diffMonths} months ago`;
  if (diffYears === 1) return "1 year ago";
  return `${diffYears} years ago`;
}

export function getCategories(
  jobs: Array<{ category?: string }> | null | undefined,
): string[] {
  if (!jobs || !Array.isArray(jobs)) return [];
  return [...new Set(jobs.map((job) => job.category).filter(Boolean))] as string[];
}

export function filterByCategory<T extends { category?: string }>(
  jobs: T[] | null | undefined,
  category: string,
): T[] {
  if (!jobs || !Array.isArray(jobs)) return [];
  if (!category || category.toLowerCase() === "all") return jobs;
  return jobs.filter((job) => job.category === category);
}

export function categoryLabel(category: string | undefined): string {
  if (!category) return "Other";
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function categoryColors(category: string | undefined) {
  return CATEGORY_COLORS[category || ""] || CATEGORY_COLORS.other!;
}

const ALLOWED_RICH_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "a",
  "blockquote",
  "hr",
  "span",
]);

const DROPPED_RICH_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "svg",
  "math",
  "template",
  "noscript",
]);

const LANG_PATTERN = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHref(raw: string | null): string | null {
  const cleaned = raw?.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
  if (!cleaned || cleaned.startsWith("//")) return null;
  try {
    const parsed = new URL(cleaned);
    if (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function sanitizeNode(
  node: Node,
  doc: Document,
  parent: Node,
): void {
  if (node.nodeType === 3) {
    parent.appendChild(doc.createTextNode(node.textContent ?? ""));
    return;
  }

  if (node.nodeType !== 1) return;

  const el = node as Element;
  const tag = el.tagName.toLowerCase();

  if (DROPPED_RICH_TAGS.has(tag)) return;

  if (!ALLOWED_RICH_TAGS.has(tag)) {
    for (const child of Array.from(el.childNodes)) {
      sanitizeNode(child, doc, parent);
    }
    return;
  }

  const clean = doc.createElement(tag);

  const dir = el.getAttribute("dir")?.trim().toLowerCase();
  if (dir === "rtl" || dir === "ltr") {
    clean.setAttribute("dir", dir);
  }

  const lang = el.getAttribute("lang")?.trim();
  if (lang && LANG_PATTERN.test(lang)) {
    clean.setAttribute("lang", lang);
  }

  if (tag === "a") {
    const safeHref = sanitizeHref(el.getAttribute("href"));
    if (safeHref) {
      clean.setAttribute("href", safeHref);
      if (el.getAttribute("target")?.trim() === "_blank") {
        clean.setAttribute("target", "_blank");
      }
      clean.setAttribute("rel", "noopener noreferrer");
    }
  }

  for (const child of Array.from(el.childNodes)) {
    sanitizeNode(child, doc, clean);
  }

  parent.appendChild(clean);
}

/**
 * Sanitizes rich-text HTML using a strict tag and attribute allowlist.
 * Drops active/embedded subtrees and neutralizes unsafe URL schemes.
 */
export function sanitizeRichHtml(html: string): string {
  if (!html) return "";

  if (typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(
      `<div id="__hf_sanitize">${html}</div>`,
      "text/html",
    );
    const root = doc.getElementById("__hf_sanitize");
    if (!root) return escapeHtml(html);

    const out = doc.createElement("div");
    for (const child of Array.from(root.childNodes)) {
      sanitizeNode(child, doc, out);
    }
    return out.innerHTML;
  }

  // Non-DOM fallback: drop dangerous subtrees and escape remaining markup.
  const withoutDangerous = html
    .replace(
      /<(script|style|iframe|object|embed|svg|math|template|noscript)\b[\s\S]*?<\/\1\s*>/gi,
      "",
    )
    .replace(
      /<(script|style|iframe|object|embed|svg|math|template|noscript)\b[^>]*\/?>/gi,
      "",
    );
  return escapeHtml(withoutDangerous.replace(/<[^>]*>/g, ""));
}

function applyInlineFormatting(text: string): string {
  if (!text) return "";
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>");
}

/**
 * Formats text/HTML for job descriptions.
 * Pre-formatted HTML from Firestore is sanitized; plain text is escaped and formatted.
 */
export function formatRichText(text: string | undefined | null): string {
  if (!text) return "";

  if (/<[a-z][\s\S]*>/i.test(text)) {
    return sanitizeRichHtml(text);
  }

  const blocks = text.split(/\n\n+/);
  let html = "";

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    const lines = trimmed.split("\n");
    const isList = lines.every(
      (line) => /^\s*[-•*]\s/.test(line) || line.trim() === "",
    );

    if (isList) {
      html += '<ul class="list-disc list-inside space-y-1">';
      for (const line of lines) {
        const content = line.replace(/^\s*[-•*]\s*/, "").trim();
        if (content) {
          html += `<li>${applyInlineFormatting(escapeHtml(content))}</li>`;
        }
      }
      html += "</ul>";
    } else {
      html += `<p>${applyInlineFormatting(escapeHtml(trimmed).replace(/\n/g, "<br>"))}</p>`;
    }
  }

  return html;
}
