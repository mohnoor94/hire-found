"use client";

import Link from "next/link";
import { Seats } from "@/components/site/seats";
import { withBasePath } from "@/lib/base-path";

type JobsEmptyStateProps = {
  message: string;
};

export function JobsEmptyState({ message }: JobsEmptyStateProps) {
  const isSearchFilter =
    message.toLowerCase().includes("search") ||
    message.toLowerCase().includes("match");

  return (
    <div className="roles-none">
      <Seats scene="taken" />
      <div>
        <p className="lead">{message}</p>
        <p className="mt-2 text-muted">
          {isSearchFilter
            ? "Try a different search term or clear filters to see all live openings."
            : "New openings show up here as they come in. Check back soon."}
        </p>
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
      <div>
        <h3 className="lead">The board is taking a breath</h3>
        <p className="mt-2 text-muted">
          We are having trouble connecting to live roles right now. Give it a
          moment, or try checking again below.
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className="btn"
        aria-label={isRetrying ? "Checking for open roles" : "Check again for open roles"}
      >
        {isRetrying ? "Checking..." : "Check again"}
      </button>
    </div>
  );
}

export function JobsNotFoundState() {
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
        href="/jobs/"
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
    <div aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="role role-loading">
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}
