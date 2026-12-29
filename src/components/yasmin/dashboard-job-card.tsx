"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { Job } from "@/lib/jobs/types";
import { hasClosed } from "@/lib/jobs/closing-date";
import { getRelativeTime, resolveApplyChannels } from "@/lib/jobs/display";
import { formatCategoryLabel, formatEmploymentType } from "@/lib/yasmin/labels";
import { withBasePath } from "@/lib/base-path";
import { Switch } from "@/components/ui/switch";
import { Seats } from "@/components/site/seats";
import {
  Check,
  Copy,
  ExternalLink,
  Pencil,
  Trash2,
} from "lucide-react";

type DashboardJobCardProps = {
  job: Job;
  index?: number;
  isLeadSeat?: boolean;
  spanFull?: boolean;
  highlighted?: boolean;
  onHighlight?: (id: string | null) => void;
  onEdit: (job: Job) => void;
  onDuplicate: (job: Job) => void;
  onDelete: (job: Job) => void;
  onToggleActive: (job: Job) => void;
  togglingId: string | null;
};

const LEADERSHIP_PATTERN =
  /\b(director|executive|head|lead|vp|chief|founder|principal)\b/i;

function formatExpiry(date: Date | null | undefined): string | null {
  if (!date) return null;
  return `${hasClosed(date) ? "Closed" : "Closes"} ${date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

export function ChairEmblem({
  size = 24,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={`ys-mini-chair ${className}`}
      width={size}
      height={Math.round(size * 0.8)}
      viewBox="0 0 48 38"
      aria-hidden="true"
    >
      <rect className="ys-mini-chair-back" x="7" width="34" height="34" rx="11" />
      <rect className="ys-mini-chair-front" x="9" y="26" width="30" height="10" />
      <rect className="ys-mini-chair-seat" x="11" y="18" width="26" height="11" rx="4" />
      <rect className="ys-mini-chair-arm" y="13" width="13" height="25" rx="6.5" />
      <rect className="ys-mini-chair-arm" x="35" y="13" width="13" height="25" rx="6.5" />
    </svg>
  );
}

export function DashboardJobCard({
  job,
  isLeadSeat = false,
  spanFull = false,
  highlighted = false,
  onHighlight,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleActive,
  togglingId,
}: DashboardJobCardProps) {
  const [copied, setCopied] = useState(false);
  const isActive = job.isActive !== false;
  const toggling = togglingId === job.id;
  const title = job.title || "Untitled";
  const posted = getRelativeTime(job.createdAt);
  const updated =
    job.updatedAt &&
    job.createdAt &&
    job.updatedAt.getTime() !== job.createdAt.getTime()
      ? getRelativeTime(job.updatedAt)
      : "";
  const hasArabic = Boolean(job.titleAr?.trim() || job.fullDescriptionAr?.trim());
  const channels = resolveApplyChannels(job);
  const cardState = !isActive ? "draft" : isLeadSeat ? "spotlight" : "live";
  const isDark = cardState === "spotlight";
  const featuredScene = LEADERSHIP_PATTERN.test(job.title || "")
    ? "search"
    : "recruitment";

  const closed = isActive && hasClosed(job.expiresAt);
  const statusLabel = !isActive
    ? "Backstage"
    : closed
      ? "Closed, so it's off your site"
    : isLeadSeat
      ? "Spotlight on /jobs"
      : "In the room";

  const rowAction = isDark
    ? "inline-flex min-h-9 touch-manipulation items-center gap-1 rounded-full px-2 text-xs font-semibold whitespace-nowrap text-[#fffafb] select-none transition-colors hover:bg-[#4d1031] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dcf25a] sm:px-2.5"
    : "inline-flex min-h-9 touch-manipulation items-center gap-1 rounded-full px-2 text-xs font-semibold whitespace-nowrap text-[#3d0a26] select-none transition-colors hover:bg-[#f6dbe4] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26] sm:px-2.5";

  const deleteAction = isDark
    ? "inline-flex min-h-9 min-w-9 touch-manipulation items-center justify-center rounded-full px-2 text-xs font-semibold text-[#ffb48a] select-none transition-colors hover:bg-[#4d1031] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb48a]"
    : "inline-flex min-h-9 min-w-9 touch-manipulation items-center justify-center rounded-full px-2 text-xs font-semibold text-[#b4233c] select-none transition-colors hover:bg-[#f6dbe4] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b4233c]";

  const meta = [
    formatCategoryLabel(job.category),
    job.companyName?.trim() || null,
    job.location?.trim() || null,
    formatEmploymentType(
      typeof job.employmentType === "string" ? job.employmentType : undefined,
    ) || null,
    job.salary?.trim() || null,
    posted ? `Posted ${posted}` : null,
    updated ? `Updated ${updated}` : null,
    formatExpiry(job.expiresAt),
  ].filter(Boolean);

  const doors = [
    channels.hasTally ? "Tally" : null,
    channels.hasBooking ? "Intro call" : null,
    channels.hasWhatsApp ? "WhatsApp" : null,
    channels.hasEmail ? "Email" : null,
  ].filter(Boolean) as string[];

  async function handleCopyLink() {
    if (!job.slug) return;
    const url = `${window.location.origin}${withBasePath(`/jobs/?id=${encodeURIComponent(job.slug)}`)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Seat link copied.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link. Open the Visit page to copy it.");
    }
  }

  return (
    <article
      data-job-id={job.id}
      data-lead-seat={isLeadSeat ? "true" : undefined}
      data-state={cardState}
      data-highlighted={highlighted ? "true" : undefined}
      onMouseEnter={() => onHighlight?.(job.id)}
      onMouseLeave={() => onHighlight?.(null)}
      onPointerEnter={() => onHighlight?.(job.id)}
      onPointerLeave={() => onHighlight?.(null)}
      onFocus={() => onHighlight?.(job.id)}
      onBlur={() => onHighlight?.(null)}
      className={`ys-seat-card ${isLeadSeat || spanFull ? "md:col-span-2" : ""}`}
    >
      <div
        className={
          isLeadSeat
            ? "grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-center"
            : ""
        }
      >
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <span
              className={`text-xs font-semibold ${
                isDark
                  ? "text-[#dcf25a]"
                  : isActive
                    ? "text-[#8c2458]"
                    : "text-[#6d4359]"
              }`}
            >
              {statusLabel}
            </span>

            <div className="flex shrink-0 items-center gap-2">
              <span
                className={`hidden text-xs font-medium sm:inline ${
                  isDark ? "text-[#f6dbe4]" : "text-[#6d4359]"
                }`}
              >
                {closed ? "Closed" : isActive ? "Live" : "Draft"}
              </span>
              <Switch
                checked={isActive}
                disabled={toggling}
                onCheckedChange={() => onToggleActive(job)}
                aria-label={`Toggle active status for ${title}`}
                className={`after:-inset-y-3.5 ${
                  isDark ? "data-[state=checked]:bg-[#dcf25a]" : ""
                }`}
              />
            </div>
          </div>

          <div className="mt-3">
            <button
              type="button"
              onClick={() => onEdit(job)}
              className={`text-left leading-[1.08] font-semibold tracking-[-0.03em] touch-manipulation hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isLeadSeat ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
              } ${
                isDark
                  ? "text-[#fffafb] focus-visible:outline-[#dcf25a]"
                  : isActive
                    ? "text-[#3d0a26] focus-visible:outline-[#3d0a26]"
                    : "text-[#583045] focus-visible:outline-[#3d0a26]"
              }`}
            >
              {title}
            </button>

            {job.titleAr?.trim() ? (
              <p
                className={`mt-1 w-fit max-w-full text-left text-sm leading-snug ${
                  isDark
                    ? "text-[#f6dbe4]"
                    : "text-[#6d4359]"
                }`}
                dir="rtl"
                lang="ar"
              >
                {job.titleAr}
              </p>
            ) : null}

            {meta.length > 0 ? (
              <p
                className={`mt-2.5 text-sm leading-relaxed ${
                  isDark ? "text-[#f6dbe4]" : "text-[#6d4359]"
                }`}
              >
                {meta.join(", ")}
              </p>
            ) : null}

            {doors.length > 0 || hasArabic ? (
              <p
                dir="ltr"
                className={`mt-2.5 text-xs font-medium ${
                  isDark ? "text-[#ffb48a]" : "text-[#3d0a26]"
                }`}
              >
                {doors.join(" / ")}
                {hasArabic ? (
                  <>
                    {doors.length > 0 ? " / " : ""}
                    <span>EN</span>
                    {" / "}
                    <span lang="ar">العربية</span>
                  </>
                ) : null}
              </p>
            ) : null}
          </div>
        </div>

        {isLeadSeat ? (
          <div className="hidden lg:block" aria-hidden="true">
            <Seats scene={featuredScene} className="w-full" />
          </div>
        ) : null}
      </div>

      <div
        className={`mt-5 flex flex-wrap items-center gap-0.5 border-t pt-3 ${
          isDark ? "border-[#fffafb]/14" : "border-[#ead8e0]"
        }`}
      >
        <button
          type="button"
          className={rowAction}
          aria-label={`Edit ${title}`}
          onClick={() => onEdit(job)}
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          <span>Edit</span>
        </button>

        {job.slug ? (
          <button
            type="button"
            className={rowAction}
            aria-label={`Copy link for ${title}`}
            onClick={() => void handleCopyLink()}
          >
            {copied ? (
              <Check
                className={`size-3.5 ${isDark ? "text-[#dcf25a]" : "text-[#3d0a26]"}`}
                aria-hidden="true"
              />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>{copied ? "Copied" : "Share"}</span>
          </button>
        ) : null}

        {isActive && job.slug ? (
          <a
            href={withBasePath(`/jobs/?id=${encodeURIComponent(job.slug)}`)}
            target="_blank"
            rel="noopener noreferrer"
            className={rowAction}
            aria-label={`View ${title} on site`}
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            <span>Visit</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}

        <button
          type="button"
          className={rowAction}
          aria-label={`Duplicate ${title}`}
          onClick={() => onDuplicate(job)}
        >
          <Copy className="size-3.5" aria-hidden="true" />
          <span>Copy</span>
        </button>

        <button
          type="button"
          className={`${deleteAction} ms-auto`}
          aria-label={`Delete ${title}`}
          title={`Delete ${title}`}
          onClick={() => onDelete(job)}
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          <span className="sr-only">Delete</span>
        </button>
      </div>
    </article>
  );
}

export default DashboardJobCard;
