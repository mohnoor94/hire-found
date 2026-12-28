"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import {
  DEMO_JOBS,
  fetchJobs,
  getCategories,
  isDemoMode,
  type Job,
} from "@/lib/jobs";
import { useFocusRevalidate } from "@/hooks/use-focus-revalidate";
import { withBasePath } from "@/lib/base-path";
import { formatCategoryLabel, formatEmploymentType } from "@/lib/yasmin/labels";
import { LINKEDIN, whatsApp } from "@/components/site/links";
import { JobCard } from "@/components/jobs/job-card";
import { JobDetail } from "@/components/jobs/job-detail";
import { SeatMap, type LocationSeat } from "@/components/jobs/seat-map";
import {
  JobsEmptyState,
  JobsErrorState,
  JobsNotFoundState,
  JobsSkeletons,
} from "@/components/jobs/jobs-states";

function matchesQuery(job: Job, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [
    job.title,
    job.titleAr,
    job.companyName,
    job.location,
    job.shortDescription,
    job.salary,
    job.category,
    formatCategoryLabel(job.category),
  ]
    .filter((part) => typeof part === "string" && part.trim())
    .join("\n")
    .toLowerCase();
  return haystack.includes(needle);
}

export function JobsPageClient() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("id");
  const demoMode = isDemoMode(searchParams);

  const [liveJobs, setLiveJobs] = useState<Job[]>([]);
  const [liveLoading, setLiveLoading] = useState(true);
  const [liveError, setLiveError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeLocation, setActiveLocation] = useState("all");
  const [activeType, setActiveType] = useState("all");
  const [query, setQuery] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const allJobs = demoMode ? DEMO_JOBS : liveJobs;
  const loading = demoMode ? false : liveLoading;
  const error = demoMode ? false : liveError;

  const isMountedRef = useRef(true);
  const allJobsRef = useRef(allJobs);

  useEffect(() => {
    allJobsRef.current = allJobs;
  }, [allJobs]);

  useEffect(() => {
    if (demoMode) return;
    isMountedRef.current = true;
    let cancelled = false;

    (async () => {
      try {
        const jobs = await fetchJobs({ bypassCache: retryKey > 0 });
        if (cancelled || !isMountedRef.current) return;
        setLiveJobs(jobs);
        setLiveError(false);
      } catch {
        if (cancelled || !isMountedRef.current) return;
        setLiveJobs([]);
        setLiveError(true);
      } finally {
        if (!cancelled && isMountedRef.current) {
          setLiveLoading(false);
          setIsRetrying(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [demoMode, retryKey]);

  function handleRetry() {
    setIsRetrying(true);
    setLiveError(false);
    recordRun();
    setRetryKey((key) => key + 1);
  }

  const { recordRun } = useFocusRevalidate(
    async () => {
      if (demoMode) return;
      try {
        const jobs = await fetchJobs({ bypassCache: true });
        if (!isMountedRef.current) return;
        setLiveJobs(jobs);
        setLiveError(false);
      } catch {
        // Keep existing open roles rendered if tab focus background fetch fails.
        if (!isMountedRef.current) return;
        if (allJobsRef.current.length === 0 && error) {
          // preserve current error state
        }
      }
    },
    { cooldownMs: 60_000, enabled: !demoMode },
  );

  // Sync SiteNav's data-ink/data-ground with the top plum or paper section on view switches.
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.scrollTo({ top: 0, behavior: "instant" });
    const frame = window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [slug, loading, demoMode]);

  const roleHref = (roleSlug: string) =>
    demoMode
      ? `/jobs/?id=${encodeURIComponent(roleSlug)}&demo=1`
      : `/jobs/?id=${encodeURIComponent(roleSlug)}`;

  const detailJob = slug
    ? loading
      ? undefined
      : (allJobs.find((job) => job.slug === slug) ?? null)
    : undefined;

  const otherJobs = useMemo(() => {
    if (!detailJob) return [];
    return allJobs
      .filter((job) => job.id !== detailJob.id)
      .sort((a, b) => {
        const aSame = a.category === detailJob.category ? 0 : 1;
        const bSame = b.category === detailJob.category ? 0 : 1;
        return aSame - bSame;
      })
      .slice(0, 3);
  }, [allJobs, detailJob]);

  const categories = useMemo(() => getCategories(allJobs), [allJobs]);
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const job of allJobs) {
      if (!job.category) continue;
      counts.set(job.category, (counts.get(job.category) ?? 0) + 1);
    }
    return counts;
  }, [allJobs]);

  const locationEntries = useMemo<LocationSeat[]>(() => {
    const counts = new Map<string, number>();
    for (const job of allJobs) {
      const value = job.location?.trim();
      if (!value) continue;
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count || a.location.localeCompare(b.location));
  }, [allJobs]);

  const hasMultipleLocations = locationEntries.length > 1;
  const singleLocation =
    locationEntries.length === 1 ? locationEntries[0]!.location : null;

  const highlightedLocation = useMemo(() => {
    if (!hoveredId) return null;
    const job = allJobs.find((item) => item.id === hoveredId);
    return job?.location?.trim() || null;
  }, [allJobs, hoveredId]);

  const employmentTypes = useMemo(() => {
    const unique = new Set<string>();
    for (const job of allJobs) {
      const value =
        typeof job.employmentType === "string" ? job.employmentType.trim() : "";
      if (value) unique.add(value);
    }
    return [...unique].sort((a, b) => a.localeCompare(b));
  }, [allJobs]);

  const filtered = allJobs.filter((job) => {
    if (activeCategory !== "all" && job.category !== activeCategory) return false;
    if (activeLocation !== "all" && job.location?.trim() !== activeLocation) {
      return false;
    }
    if (
      activeType !== "all" &&
      (typeof job.employmentType === "string"
        ? job.employmentType.trim()
        : "") !== activeType
    ) {
      return false;
    }
    return matchesQuery(job, query);
  });

  const hasActiveFilters = Boolean(
    query.trim() ||
      activeCategory !== "all" ||
      activeLocation !== "all" ||
      activeType !== "all",
  );

  function clearFilters() {
    setQuery("");
    setActiveCategory("all");
    setActiveLocation("all");
    setActiveType("all");
  }

  const emptyMessage = query.trim()
    ? "No roles match that search."
    : activeLocation !== "all" || activeType !== "all"
      ? "No roles match those filters."
      : activeCategory === "all"
        ? "Every seat is taken."
        : `Nothing in ${formatCategoryLabel(activeCategory)} just yet`;

  const countLabel = hasActiveFilters
    ? `Showing ${filtered.length} of ${allJobs.length} ${allJobs.length === 1 ? "open role" : "open roles"}`
    : filtered.length === 1
      ? "1 open role"
      : `${filtered.length} open roles`;

  const seatPillLabel = singleLocation
    ? `${allJobs.length} ${allJobs.length === 1 ? "seat" : "seats"} open in ${singleLocation}`
    : allJobs.length === 1
      ? "1 seat open right now"
      : `${allJobs.length} seats open right now`;

  const hasSeats = !loading && !error && allJobs.length > 0;
  const showFeatured = !hasActiveFilters && filtered.length > 1;

  if (slug) {
    if (!loading && !error && detailJob) {
      return (
        <div key={slug} className="job-view-transition">
          <JobDetail
            job={detailJob}
            otherJobs={otherJobs}
            demoMode={demoMode}
          />
        </div>
      );
    }

    return (
      <div key={slug} className="job-view-transition">
        <section
          data-tone="light"
          className="bg-warm px-[var(--edge)] pt-[calc(var(--site-nav-offset)+2.5rem)] pb-16"
          aria-label="Job details"
        >
          <div className="site-width">
            {loading || detailJob === undefined ? (
              <div className="flex justify-center py-16">
                <div
                  className="size-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary"
                  role="status"
                  aria-label="Loading job"
                />
              </div>
            ) : null}

            {!loading && error ? (
              <JobsErrorState onRetry={handleRetry} isRetrying={isRetrying} />
            ) : null}

            {!loading && !error && detailJob === null ? (
              <JobsNotFoundState backHref={demoMode ? "/jobs/?demo=1" : "/jobs/"} />
            ) : null}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div key="directory" className="job-view-transition">
      <section
        data-tone="dark"
        data-ground="plum"
        className="jobs-stage"
        aria-label="Open roles overview"
      >
        <div className="site-width">
          <div className="jobs-stage-top">
            <div className="jobs-stage-intro">
              <div className="jobs-stage-kicker">
                <p className="jobs-welcome" lang="ar" dir="rtl">
                  تفضّلوا
                </p>
                {hasSeats ? (
                  <p className="jobs-count-pill">
                    <span className="jobs-count-dot" aria-hidden="true" />
                    {seatPillLabel}
                  </p>
                ) : null}
                {demoMode ? (
                  <div className="jobs-demo-pill" role="status">
                    <span>Preview mode: showing {DEMO_JOBS.length} sample open seats.</span>
                    <Link href="/jobs/">Exit preview</Link>
                  </div>
                ) : null}
              </div>

              <h1 className="big jobs-hero-title">
                Find your <span>seat.</span>
              </h1>
              <p className="jobs-stage-lead">
                Roles I’m matching across Jordan and the Gulf. No bots, no
                endless portals, just a direct chair across from me.
              </p>
            </div>

            {!hasSeats || !hasMultipleLocations ? (
              <img
                className="spare-chair jobs-stage-chair"
                src={withBasePath("/assets/yasmin/chair.webp")}
                alt=""
                loading="lazy"
                width={732}
                height={495}
              />
            ) : null}
          </div>

          {hasSeats && hasMultipleLocations ? (
            <SeatMap
              locations={locationEntries}
              totalCount={allJobs.length}
              activeLocation={activeLocation}
              highlightedLocation={highlightedLocation}
              onSelectLocation={setActiveLocation}
            />
          ) : null}
        </div>
      </section>

      <section
        data-tone="light"
        className="solid sheet-top jobs-floor"
        aria-label="Job listings"
      >
        <div className="site-width">
          {hasSeats ? (
            <div className="jobs-controls">
              <div className="jobs-search-wrap">
                <label htmlFor="job-search" className="sr-only">
                  Search roles
                </label>
                <Search className="jobs-search-icon size-5" aria-hidden="true" />
                <input
                  id="job-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search role, city, or Arabic..."
                  autoComplete="off"
                  enterKeyHint="search"
                  className="jobs-search"
                />
                {query.trim() ? (
                  <button
                    type="button"
                    className="jobs-search-clear"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              {categories.length > 1 ? (
                <div
                  className="jobs-pills"
                  role="group"
                  aria-label="Filter jobs by category"
                >
                  <button
                    type="button"
                    className={`jobs-pill ${activeCategory === "all" ? "active" : ""}`}
                    aria-label="Show all jobs"
                    aria-pressed={activeCategory === "all"}
                    onClick={() => setActiveCategory("all")}
                  >
                    <span>All</span>
                    <span className="jobs-pill-count">{allJobs.length}</span>
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      className={`jobs-pill ${activeCategory === category ? "active" : ""}`}
                      aria-label={`Filter by ${category}`}
                      aria-pressed={activeCategory === category}
                      onClick={() => setActiveCategory(category)}
                    >
                      <span>{formatCategoryLabel(category)}</span>
                      <span className="jobs-pill-count">
                        {categoryCounts.get(category) ?? 0}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}

              {employmentTypes.length > 1 ? (
                <div className="jobs-subfilters">
                  <div
                    className="jobs-subfilter-group"
                    role="group"
                    aria-label="Filter by employment type"
                  >
                    <span className="jobs-subfilter-label">Type</span>
                    <button
                      type="button"
                      className={`jobs-chip ${activeType === "all" ? "active" : ""}`}
                      aria-pressed={activeType === "all"}
                      onClick={() => setActiveType("all")}
                    >
                      Any type
                    </button>
                    {employmentTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        className={`jobs-chip ${activeType === type ? "active" : ""}`}
                        aria-pressed={activeType === type}
                        onClick={() => setActiveType(type)}
                      >
                        {formatEmploymentType(type)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="mt-8" aria-label="Job listings grid" aria-live="polite">
            {loading ? <JobsSkeletons count={4} /> : null}

            {!loading && error ? (
              <JobsErrorState onRetry={handleRetry} isRetrying={isRetrying} />
            ) : null}

            {!loading && !error && filtered.length === 0 ? (
              <JobsEmptyState
                message={emptyMessage}
                onClearFilters={hasActiveFilters ? clearFilters : undefined}
              />
            ) : null}

            {!loading && !error && filtered.length > 0 ? (
              <>
                <div className="jobs-summary">
                  <p>{countLabel}</p>
                  {hasActiveFilters ? (
                    <button
                      type="button"
                      className="jobs-clear-link"
                      onClick={clearFilters}
                    >
                      Clear filters
                    </button>
                  ) : null}
                </div>
                <div className="seat-grid">
                  {filtered.map((job, idx) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      index={idx}
                      href={roleHref(job.slug)}
                      featured={showFeatured && idx === 0}
                      highlighted={hoveredId === job.id}
                      onHighlight={setHoveredId}
                    />
                  ))}
                </div>
              </>
            ) : null}
          </div>

          {hasSeats ? (
            <div className="jobs-outro">
              <div>
                <h2>Don’t see your seat yet?</h2>
                <p>
                  New roles land here before anywhere else. Follow along or send
                  a short note so I know what you are looking for next.
                </p>
              </div>
              <div className="actions">
                <a
                  className="btn"
                  href={whatsApp(
                    "Hi Yasmin! I checked the open roles board and wanted to introduce myself for future roles.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp me
                </a>
                <a
                  className="link"
                  href={LINKEDIN}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Follow on LinkedIn
                </a>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
