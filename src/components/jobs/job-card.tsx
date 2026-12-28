"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Job } from "@/lib/jobs";
import { getRelativeTime, isRecentJob, truncateText } from "@/lib/jobs";
import { formatCategoryLabel, formatEmploymentType } from "@/lib/yasmin/labels";
import { Seats } from "@/components/site/seats";

const POSTER_TONES = ["blush", "apricot", "paper"] as const;
const LEADERSHIP_PATTERN = /\b(director|executive|head|lead|vp|chief|founder|principal)\b/i;

type JobCardProps = {
  job: Job;
  index: number;
  href: string;
  featured?: boolean;
  highlighted?: boolean;
  onHighlight?: (id: string | null) => void;
};

export function MiniChair({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `mini-chair ${className}` : "mini-chair"}
      viewBox="0 0 48 38"
      aria-hidden="true"
    >
      <rect className="mini-chair-back" x="7" width="34" height="34" rx="11" />
      <rect className="mini-chair-front" x="9" y="26" width="30" height="10" />
      <rect className="mini-chair-seat" x="11" y="18" width="26" height="11" rx="4" />
      <rect className="mini-chair-arm" y="13" width="13" height="25" rx="6.5" />
      <rect className="mini-chair-arm" x="35" y="13" width="13" height="25" rx="6.5" />
    </svg>
  );
}

export function JobCard({
  job,
  index,
  href,
  featured = false,
  highlighted = false,
  onHighlight,
}: JobCardProps) {
  const isNew = isRecentJob(job.createdAt);
  const hasArabic = Boolean(job.titleAr?.trim() || job.fullDescriptionAr?.trim());
  const employmentType = formatEmploymentType(
    typeof job.employmentType === "string" ? job.employmentType : undefined,
  );
  const primaryFacts = [job.location?.trim() || null, employmentType || null].filter(
    Boolean,
  );
  const quietMeta = [
    job.companyName?.trim() || null,
    getRelativeTime(job.createdAt) || null,
  ].filter(Boolean);
  const posterTone = featured
    ? "featured"
    : POSTER_TONES[(index - 1 + POSTER_TONES.length) % POSTER_TONES.length];
  const featuredScene = LEADERSHIP_PATTERN.test(job.title || "")
    ? "search"
    : "recruitment";

  return (
    <Link
      href={href}
      className={`seat-poster${featured ? " seat-poster-featured" : ""}`}
      data-poster-tone={posterTone}
      data-hot={highlighted || undefined}
      onMouseEnter={() => onHighlight?.(job.id)}
      onMouseLeave={() => onHighlight?.(null)}
      onFocus={() => onHighlight?.(job.id)}
      onBlur={() => onHighlight?.(null)}
    >
      <div className="seat-poster-content">
        <div className="seat-poster-top">
          <div className="role-kicker">
            <span className="poster-num" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            {featured ? <span className="role-new">Featured seat</span> : null}
            <span className="role-category">
              {formatCategoryLabel(job.category)}
            </span>
            {isNew && !featured ? <span className="role-new">New</span> : null}
            {hasArabic ? (
              <span className="role-lang" lang="ar">
                EN / العربية
              </span>
            ) : null}
            {job.allowBooking === true ? (
              <span className="role-lang">Intro call</span>
            ) : null}
          </div>
          {!featured ? <MiniChair /> : null}
        </div>

        <div className="seat-poster-body">
          <h3>{job.title}</h3>
          {job.titleAr?.trim() ? (
            <p dir="rtl" lang="ar" className="role-title-ar">
              {job.titleAr}
            </p>
          ) : null}
          {job.shortDescription?.trim() ? (
            <p className="role-summary">
              {truncateText(job.shortDescription, featured ? 190 : 145)}
            </p>
          ) : null}
        </div>

        <div className="seat-poster-foot">
          <div className="role-facts">
            {primaryFacts.length > 0 ? (
              <p className="role-facts-primary">{primaryFacts.join(" · ")}</p>
            ) : null}
            {job.salary?.trim() ? (
              <p className="role-salary">{job.salary.trim()}</p>
            ) : null}
            {quietMeta.length > 0 ? (
              <p className="role-meta">{quietMeta.join(" · ")}</p>
            ) : null}
          </div>

          <span className="role-go" aria-hidden="true">
            <span>{featured ? "Take a look" : "Sit in this seat"}</span>
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>

      {featured ? (
        <div className="seat-poster-visual" aria-hidden="true">
          <Seats scene={featuredScene} />
        </div>
      ) : null}
    </Link>
  );
}
