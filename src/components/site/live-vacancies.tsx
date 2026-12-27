"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { fetchJobs, getCategories, type Job } from "@/lib/jobs";
import { formatCategoryLabel } from "@/lib/yasmin/labels";
import { Seats } from "@/components/site/seats";
import { JobCard } from "@/components/jobs/job-card";
import { JobsErrorState, JobsSkeletons } from "@/components/jobs/jobs-states";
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
      data-tone="light"
      data-chapter="hiring"
      className="solid roles"
    >
      <div>
        <div className="roles-head reveal-on-scroll">
          <h2 className="big">
            {jobs?.length === 0 && !error
              ? "Every seat is taken."
              : "Seats open right now."}
          </h2>
          {jobs?.length !== 0 && (
            <Link href="/jobs/" className="link">
              See every open role
            </Link>
          )}
        </div>

        {jobs && jobs.length > 0 && categories.length > 1 && (
          <div
            className="mb-8 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter jobs by category"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                className={`filter-pill ${category === cat ? "active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {cat === "all" ? "All" : formatCategoryLabel(cat)}
              </button>
            ))}
          </div>
        )}

        <div id="vacancy-grid">
          {jobs === null && (
            <div aria-busy="true" aria-label="Loading open roles">
              <JobsSkeletons count={4} />
            </div>
          )}

          {jobs && !error && filtered.length > 0 && (
            <div className="flex flex-col">
              {filtered.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}

          {jobs && !error && filtered.length === 0 && (
            <div className="roles-none">
              <Seats scene="taken" />
              <p className="lead">
                {category === "all"
                  ? "New roles show up here as they come in. Check back soon."
                  : `Nothing in ${formatCategoryLabel(category)} just yet.`}
              </p>
              {category !== "all" && (
                <button
                  type="button"
                  className="link"
                  onClick={() => setCategory("all")}
                >
                  Show every role
                </button>
              )}
            </div>
          )}

          {error && (
            <JobsErrorState
              onRetry={handleReload}
              isRetrying={isReloading}
            />
          )}
        </div>
      </div>
    </section>
  );
}
