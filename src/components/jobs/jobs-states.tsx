"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { INSTAGRAM, LINKEDIN } from "@/components/site/links";
import { Seats } from "@/components/site/seats";
import { TakenSeats } from "@/components/jobs/taken-seats";
import { withBasePath } from "@/lib/base-path";

const TAKEN_WORDS = ["Every", "seat", "is", "taken."] as const;

type JobsEmptyStateProps = {
  message: string;
  onClearFilters?: () => void;
};

export function JobsEmptyState({
  message,
  onClearFilters,
}: JobsEmptyStateProps) {
  const isFiltered = Boolean(onClearFilters);
  const [activeSeat, setActiveSeat] = useState<number | null>(null);
  const animateHeadline = !isFiltered && message === "Every seat is taken.";

  return (
    <div className="roles-none">
      {isFiltered ? (
        <Seats scene="taken" />
      ) : (
        <TakenSeats onActiveChange={setActiveSeat} />
      )}
      <div className="roles-none-copy">
        {animateHeadline ? (
          <p className="lead taken-headline">
            {TAKEN_WORDS.map((word, idx) => (
              <Fragment key={word}>
                {idx > 0 ? " " : null}
                <span
                  className="taken-word"
                  data-hop={activeSeat === idx ? "" : undefined}
                  data-wink={activeSeat === 4 && idx === 1 ? "" : undefined}
                >
                  {word}
                </span>
              </Fragment>
            ))}
          </p>
        ) : (
          <p className="lead">{message}</p>
        )}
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
                href={INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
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
