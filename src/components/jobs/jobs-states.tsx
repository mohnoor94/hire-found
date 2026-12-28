"use client";

import Link from "next/link";
import { LINKEDIN, whatsApp } from "@/components/site/links";
import { Seats } from "@/components/site/seats";
import { withBasePath } from "@/lib/base-path";

type JobsEmptyStateProps = {
  message: string;
  onClearFilters?: () => void;
};

export function JobsEmptyState({
  message,
  onClearFilters,
}: JobsEmptyStateProps) {
  const isFiltered = Boolean(onClearFilters);

  return (
    <div className="roles-none">
      <Seats scene="taken" />
      <div className="roles-none-copy">
        <p className="lead">{message}</p>
        <p className="mt-2 text-muted">
          {isFiltered
            ? "Try a different search term or clear your filters to see every open seat."
            : "New openings show up here before anywhere else. In the meantime, stay close."}
        </p>
        <div className="actions mt-6">
          {isFiltered ? (
            <button type="button" className="btn" onClick={onClearFilters}>
              Clear filters
            </button>
          ) : (
            <>
              <a
                className="link"
                href={LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
              >
                Follow me on LinkedIn
              </a>
              <a
                className="link"
                href={whatsApp(
                  "Hi Yasmin! I checked the open roles board and wanted to introduce myself for future roles.",
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                Send a quick note on WhatsApp
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

type JobsErrorStateProps = {
  onRetry: () => void;
  isRetrying?: boolean;
};

export function JobsErrorState({
  onRetry,
  isRetrying = false,
}: JobsErrorStateProps) {
  return (
    <div role="alert" aria-live="polite" className="roles-none">
      <Seats scene="taken" />
      <div className="roles-none-copy">
        <h3 className="lead">The board is taking a breath</h3>
        <p className="mt-2 text-muted">
          We are having trouble connecting to live roles right now. Give it a
          moment, or try checking again below.
        </p>
        <div className="actions mt-6">
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="btn"
            aria-label={
              isRetrying
                ? "Checking for open roles"
                : "Check again for open roles"
            }
          >
            {isRetrying ? "Checking..." : "Check again"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function JobsNotFoundState({
  backHref = "/jobs/",
}: {
  backHref?: string;
}) {
  return (
    <div className="role-gone">
      <img
        className="spare-chair"
        src={withBasePath("/assets/yasmin/chair.webp")}
        alt=""
        width={732}
        height={495}
      />
      <h1 className="big">Job Not Found</h1>
      <p className="lead">
        This role is no longer available or may have been removed. Browse the
        current openings.
      </p>
      <Link
        href={backHref}
        className="btn"
        aria-label="Back to all job listings"
        data-back-link="true"
      >
        View all jobs
      </Link>
    </div>
  );
}

export function JobsSkeletons({ count = 4 }: { count?: number }) {
  return (
    <div className="seat-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className={`seat-poster seat-poster-skeleton${i === 0 ? " seat-poster-featured" : ""}`}
        >
          <span className="sk-kicker" />
          <span className="sk-title" />
          <span className="sk-summary" />
          <div className="sk-foot">
            <span className="sk-line" />
            <span className="sk-pill" />
          </div>
        </div>
      ))}
    </div>
  );
}
