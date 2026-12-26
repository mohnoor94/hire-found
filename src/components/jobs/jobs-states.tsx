"use client";

import Link from "next/link";
import { RefreshCwIcon } from "lucide-react";

const primaryAction =
  "yb-btn";

type JobsEmptyStateProps = {
  message: string;
};

export function JobsEmptyState({ message }: JobsEmptyStateProps) {
  const isSearchFilter =
    message.toLowerCase().includes("search") ||
    message.toLowerCase().includes("match");

  return (
    <div className="yb-tile">
      <p className="yb-title">{message}</p>
      <p className="yb-body mt-3 max-w-[46ch]">
        {isSearchFilter
          ? "Try a different search term or clear filters to see all live openings."
          : "New openings show up here as they come in. Check back soon."}
      </p>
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
    <div
      role="alert"
      aria-live="polite"
      className="yb-tile"
    >
      <div className="grid justify-items-start gap-4">
        <h3 className="yb-title">
          The board is taking a breath
        </h3>
        <p className="yb-body max-w-[46ch]">
          We are having trouble connecting to live roles right now. Give it a moment, or try checking again below.
        </p>
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="yb-btn mt-2 disabled:opacity-60"
          aria-label={isRetrying ? "Checking for open roles" : "Check again for open roles"}
        >
          <RefreshCwIcon
            className={`size-4 transition-transform ${isRetrying ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{isRetrying ? "Checking..." : "Check again"}</span>
        </button>
      </div>
    </div>
  );
}

export function JobsNotFoundState() {
  return (
    <div className="flex flex-col items-start py-10">
      <h1 className="yb-head mb-4">Job Not Found</h1>
      <p className="mb-8 yb-body max-w-[46ch]">
        This role is no longer available or may have been removed. Browse the
        current openings.
      </p>
      <Link
        href="/jobs/"
        className={primaryAction}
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
    <div className="yb-board" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="yb-tile motion-safe:animate-pulse">
          <div className="h-7 w-2/3 rounded-full bg-[var(--hf-warm-dark)]" />
          <div className="mt-3 h-4 w-full max-w-md rounded-full bg-[var(--card)]" />
          <div className="mt-4 h-3 w-48 rounded-full bg-[var(--card)]" />
        </div>
      ))}
    </div>
  );
}
