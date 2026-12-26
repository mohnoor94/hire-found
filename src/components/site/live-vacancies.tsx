"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { fetchJobs, getCategories, type Job } from "@/lib/jobs";
import { formatCategoryLabel } from "@/lib/yasmin/labels";
import { JobCard } from "@/components/jobs/job-card";
import { JobsErrorState } from "@/components/jobs/jobs-states";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { useFocusRevalidate } from "@/hooks/use-focus-revalidate";

export function LiveVacancies() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [error, setError] = useState(false);
  const [isReloading, setIsReloading] = useState(false);
  const [category, setCategory] = useState("all");
  const isMountedRef = useRef(true);
  const jobsRef = useRef(jobs);
  const containerRef = useScrollReveal<HTMLElement>({
    selector: ".reveal-on-scroll",
    staggerMs: 60,
  });

  useEffect(() => {
    jobsRef.current = jobs;
  }, [jobs]);

  useEffect(() => {
    isMountedRef.current = true;
    let cancelled = false;

    (async () => {
      try {
        const list = await fetchJobs({ limit: 4 });
        if (!cancelled && isMountedRef.current) {
          setJobs(list);
          setError(false);
        }
      } catch {
        if (!cancelled && isMountedRef.current) {
          setJobs([]);
          setError(true);
        }
      }
    })();

    return () => {
      cancelled = true;
      isMountedRef.current = false;
    };
  }, []);

  const handleReload = async () => {
    recordRun();
    setIsReloading(true);
    try {
      const list = await fetchJobs({ limit: 4, bypassCache: true });
      if (isMountedRef.current) {
        setJobs(list);
        setError(false);
      }
    } catch {
      if (isMountedRef.current) {
        setJobs([]);
        setError(true);
      }
    } finally {
      if (isMountedRef.current) {
        setIsReloading(false);
      }
    }
  };

  const { recordRun } = useFocusRevalidate(async () => {
    try {
      const list = await fetchJobs({ limit: 4, bypassCache: true });
      if (isMountedRef.current) {
        setJobs(list);
        setError(false);
      }
    } catch {
      // Resilience: if the user already has jobs rendered, keep them on screen
      // rather than flashing an error card on background fetch failure.
      if (isMountedRef.current && jobsRef.current === null) {
        setJobs([]);
        setError(true);
      }
    }
  }, { cooldownMs: 60_000 });

  const categories = ["all", ...getCategories(jobs || [])];
  const filtered =
    category === "all"
      ? jobs || []
      : (jobs || []).filter((j) => j.category === category);

  return (
    <section
      id="vacancies"
      ref={containerRef}
      data-field="day"
      data-chapter=""
      className="s-roles"
    >
      <div className="s-roles-head">
        <h2 className="yb-head reveal-on-scroll">Looking for a job?</h2>
        <div className="reveal-on-scroll grid gap-6">
          <p className="yb-lead">
            Roles I’m filling right now. If one feels right, apply, even if
            you only tick most of the boxes.
          </p>
          <div>
            <Link href="/jobs/" className="yb-btn">
              See all open roles
            </Link>
          </div>
        </div>
      </div>

      <div>
      {jobs && jobs.length > 0 && categories.length > 2 && (
        <div
          className="mb-6 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter jobs by category"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              className="yb-filter"
              onClick={() => setCategory(cat)}
            >
              {cat === "all" ? "All" : formatCategoryLabel(cat)}
            </button>
          ))}
        </div>
      )}

      <div id="vacancy-grid">
        {jobs === null && (
          <div
            className="yb-board"
            aria-busy="true"
            aria-label="Loading open roles"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="yb-tile h-32 motion-safe:animate-pulse"
              />
            ))}
          </div>
        )}

        {jobs && !error && filtered.length > 0 && (
          <div className="yb-board">
            {filtered.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}

        {jobs && !error && filtered.length === 0 && (
          <div className="yb-tile">
            <h3 className="yb-title">
              {category === "all"
                ? "Quiet on the board"
                : `Nothing in ${formatCategoryLabel(category)} just yet`}
            </h3>
            <p className="yb-body mt-3 max-w-[46ch]">
              {category === "all"
                ? "New openings show up here as they come in. Check back soon."
                : `There are currently no active openings filed under ${formatCategoryLabel(category)}.`}
            </p>
            {category !== "all" && (
              <div>
                <button
                  type="button"
                  onClick={() => setCategory("all")}
                  className="yb-link"
                >
                  Show all active roles
                </button>
              </div>
            )}
          </div>
        )}

        {error && (
          <JobsErrorState onRetry={handleReload} isRetrying={isReloading} />
        )}
      </div>
      </div>
    </section>
  );
}
