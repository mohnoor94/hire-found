"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { User } from "firebase/auth";
import type { Job } from "@/lib/jobs/types";
import { filterJobs, type ChannelFilter } from "@/lib/jobs/filters";
import { formatCategoryLabel } from "@/lib/yasmin/labels";
import { withBasePath } from "@/lib/base-path";
import { GreetingCard } from "./greeting-card";
import { StudioRoom3D, type RoomFormation } from "./studio-room-3d";
import { RoomOverview } from "./room-overview";
import { DashboardJobCard } from "./dashboard-job-card";
import {
  ArrowUpRight,
  Calendar,
  FileText,
  Globe,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";

const DEBOUNCE_MS = 300;
const SKELETON_COUNT = 3;

const selectClass =
  "h-10 w-full cursor-pointer rounded-full border border-[#cfb5c2] bg-white px-3.5 text-xs font-semibold text-[#3d0a26] transition-colors hover:border-[#3d0a26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26]";

const DOCK_LINKS = [
  { href: withBasePath("/jobs/"), label: "Open roles board", icon: Users },
  { href: withBasePath("/"), label: "Live website", icon: Globe },
  { href: "https://app.cal.com", label: "Cal.com calendar", icon: Calendar },
  { href: "https://tally.so/forms/create", label: "Tally forms", icon: FileText },
];

type DashboardProps = {
  user: User;
  jobs: Job[];
  loading: boolean;
  error: boolean;
  celebrateNonce?: number;
  onRefresh: () => void;
  onNewJob: () => void;
  onEdit: (job: Job) => void;
  onDuplicate: (job: Job) => void;
  onDelete: (job: Job) => void;
  onToggleActive: (job: Job) => void;
  togglingId: string | null;
};

type StatusFilter = "all" | "active" | "inactive";

export function YasminDashboard({
  user,
  jobs,
  loading,
  error,
  celebrateNonce = 0,
  onRefresh,
  onNewJob,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleActive,
  togglingId,
}: DashboardProps) {
  const [formation, setFormation] = useState<RoomFormation>("arc");
  const [hoveredJobId, setHoveredJobId] = useState<string | null>(null);
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [location, setLocation] = useState("all");
  const [channel, setChannel] = useState<ChannelFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [refineOpen, setRefineOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(searchText);
    }, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchText]);

  const categories = useMemo(() => {
    return [...new Set(jobs.map((j) => j.category).filter(Boolean))].sort() as string[];
  }, [jobs]);

  const locations = useMemo(() => {
    return [
      ...new Set(jobs.map((j) => j.location?.trim()).filter(Boolean)),
    ].sort() as string[];
  }, [jobs]);

  const filtered = useMemo(
    () =>
      filterJobs(jobs, {
        searchText: debouncedSearch,
        category,
        location,
        channel,
        status,
      }),
    [jobs, debouncedSearch, category, location, channel, status],
  );

  const activeJobs = jobs.filter((job) => job.isActive !== false);
  const activeCount = activeJobs.length;
  const inactiveCount = jobs.length - activeCount;
  const leadActiveId = activeJobs.length > 0 ? activeJobs[0]!.id : null;
  const showSkeleton = loading && jobs.length === 0 && !error;
  const hasFacetFilters =
    category !== "all" || location !== "all" || channel !== "all";
  const hasFilters =
    Boolean(searchText.trim()) || hasFacetFilters || status !== "all";
  const showRefineBar = refineOpen || hasFacetFilters;

  const listLabel = loading
    ? jobs.length === 0
      ? "Gathering seats..."
      : "Refreshing..."
    : error && jobs.length === 0
      ? "Could not load"
      : jobs.length === filtered.length
        ? `${jobs.length} ${jobs.length === 1 ? "seat" : "seats"}`
        : `${filtered.length} of ${jobs.length}`;

  function clearFilters() {
    setSearchText("");
    setDebouncedSearch("");
    setCategory("all");
    setLocation("all");
    setChannel("all");
    setStatus("all");
  }

  return (
    <div>
      {/* Act 1: The Interactive 3D Director's Room */}
      <section
        aria-label="Director's room"
        className="ys-stage pt-[calc(5.25rem+env(safe-area-inset-top,0px))] pb-14 sm:pb-16"
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-5">
            <GreetingCard
              key={user.uid}
              user={user}
              activeJobsCount={activeCount}
              totalJobsCount={jobs.length}
              onNewJob={onNewJob}
            />
          </div>

          <div className="lg:col-span-7">
            <StudioRoom3D
              jobs={jobs}
              loading={loading}
              formation={formation}
              onFormationChange={setFormation}
              highlightedJobId={hoveredJobId}
              onHoverJob={setHoveredJobId}
              onSelectJob={onEdit}
              celebrateNonce={celebrateNonce}
            />
          </div>
        </div>
      </section>

      {/* Act 2: Warm Paper Studio Desk */}
      <section
        aria-label="Your seats desk"
        className="ys-sheet -mt-6 pb-[max(3.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
          <RoomOverview
            jobs={jobs}
            loading={loading}
            onNewJob={onNewJob}
            onEdit={onEdit}
          />

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-baseline gap-3">
                <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#3d0a26] sm:text-3xl">
                  Your seats
                </h2>
                <span className="text-sm font-medium text-[#6d4359] tabular-nums">
                  {listLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#6d4359]">
                Hover a card to lift its chair in the room above, or toggle live to move it onstage.
              </p>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="ys-btn-quiet self-start sm:self-auto"
              title="Refresh seats"
            >
              <RefreshCw
                className={`size-3.5 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>

          {/* Minimalist Filter Rail */}
          <div className="mt-6 space-y-4 border-y border-[#ead8e0] py-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter by status"
              >
                <StatusFilterPill
                  count={jobs.length}
                  label="All"
                  statusKey="all"
                  pressed={status === "all"}
                  onClick={() => setStatus("all")}
                />
                <StatusFilterPill
                  count={activeCount}
                  label="In the room"
                  statusKey="active"
                  pressed={status === "active"}
                  onClick={() => setStatus("active")}
                />
                <StatusFilterPill
                  count={inactiveCount}
                  label="Backstage"
                  statusKey="inactive"
                  pressed={status === "inactive"}
                  onClick={() => setStatus("inactive")}
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="ys-search-wrap flex-1 md:w-60">
                  <Search
                    className="pointer-events-none size-4 shrink-0 text-[#6d4359]"
                    aria-hidden="true"
                  />
                  <input
                    id="listing-search"
                    type="search"
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Find a seat..."
                    autoComplete="off"
                    enterKeyHint="search"
                    className="h-10 w-full bg-transparent px-2.5 text-sm font-medium text-[#3d0a26] placeholder:text-[#6d4359] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  aria-expanded={showRefineBar}
                  onClick={() => setRefineOpen((prev) => !prev)}
                  className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26] ${
                    showRefineBar
                      ? "border-[#3d0a26] bg-[#3d0a26] text-[#dcf25a]"
                      : "border-[#cfb5c2] bg-white text-[#3d0a26] hover:border-[#3d0a26] hover:bg-[#f6dbe4]"
                  }`}
                >
                  <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                  <span>Refine</span>
                </button>
              </div>
            </div>

            {showRefineBar ? (
              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="sm:w-44">
                  <select
                    id="listing-category"
                    aria-label="Filter by category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className={selectClass}
                  >
                    <option value="all">All categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {formatCategoryLabel(cat)}
                      </option>
                    ))}
                  </select>
                </div>

                {locations.length > 1 ? (
                  <div className="sm:w-44">
                    <select
                      id="listing-location"
                      aria-label="Filter by location"
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      className={selectClass}
                    >
                      <option value="all">All locations</option>
                      {locations.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}

                <div className="sm:w-48">
                  <select
                    id="listing-channel"
                    aria-label="Filter by apply channel"
                    value={channel}
                    onChange={(event) =>
                      setChannel(event.target.value as ChannelFilter)
                    }
                    className={selectClass}
                  >
                    <option value="all">All doors</option>
                    <option value="booking">Intro call (Cal.com)</option>
                    <option value="whatsapp">WhatsApp open</option>
                    <option value="email-only">Email only</option>
                    <option value="tally">Tally form</option>
                  </select>
                </div>

                {hasFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex min-h-9 items-center gap-1 self-start rounded-full px-3 text-xs font-semibold text-[#8c2458] transition-colors hover:bg-[#f6dbe4] sm:ms-auto sm:self-center"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                    <span>Clear filters</span>
                  </button>
                ) : null}
              </div>
            ) : hasFilters ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-xs font-semibold text-[#8c2458] transition-colors hover:bg-[#f6dbe4]"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  <span>Clear filters</span>
                </button>
              </div>
            ) : null}
          </div>

          {error && jobs.length > 0 ? (
            <div
              role="alert"
              className="mt-5 flex flex-col items-start gap-3 rounded-2xl border border-[#b4233c]/25 bg-[#fdf0f2] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm text-[#3d0a26]">
                Could not refresh your seats right now. Showing the last copy that loaded.
              </p>
              <button type="button" onClick={onRefresh} className="ys-btn-quiet">
                Retry
              </button>
            </div>
          ) : null}

          <div className="mt-7" aria-busy={loading}>
            {showSkeleton ? (
              <div aria-hidden="true" className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
                  <div
                    key={index}
                    className={`rounded-2xl border border-[#ead8e0] bg-[#f7eef2] p-6 ${
                      index === 0 ? "md:col-span-2" : ""
                    }`}
                  >
                    <div className="h-5 w-2/5 rounded bg-[#ead8e0]" />
                    <div className="mt-3 h-3.5 w-1/3 rounded bg-[#ead8e0]" />
                    <div className="mt-6 h-4 w-1/4 rounded bg-[#ead8e0]" />
                  </div>
                ))}
              </div>
            ) : null}

            {!showSkeleton && error && jobs.length === 0 ? (
              <div
                className="rounded-2xl border border-[#ead8e0] bg-white p-10 text-center"
                role="alert"
              >
                <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[#3d0a26]">
                  Could not load your seats
                </h3>
                <p className="mx-auto mt-2 max-w-[42ch] text-sm leading-relaxed text-[#6d4359]">
                  Check your connection and try again.
                </p>
                <button
                  type="button"
                  onClick={onRefresh}
                  className="ys-btn-plum mt-6"
                >
                  Retry
                </button>
              </div>
            ) : null}

            {!showSkeleton && !error && filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#cfb5c2] bg-[#f7eef2]/60 p-10 text-center">
                <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[#3d0a26]">
                  {jobs.length === 0 ? "Nothing on the desk yet" : "No seats match that"}
                </h3>
                <p className="mx-auto mt-2 max-w-[42ch] text-sm leading-relaxed text-[#6d4359]">
                  {jobs.length === 0
                    ? "Put out a new chair whenever the next role is ready."
                    : "Try another word, or clear the filters to see every seat."}
                </p>
                {jobs.length === 0 ? (
                  <button
                    type="button"
                    onClick={onNewJob}
                    className="ys-btn ys-btn-on-light mt-6"
                  >
                    Put out a new chair
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ys-btn-quiet mt-6"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : null}

            {!showSkeleton && !(error && jobs.length === 0) && filtered.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {(() => {
                  const hasLead = activeCount > 1 && filtered.some((j) => j.id === leadActiveId);
                  const nonLeadCount = hasLead ? filtered.length - 1 : filtered.length;
                  const lastId = filtered[filtered.length - 1]?.id;
                  return filtered.map((job, idx) => {
                    const isLeadSeat = activeCount > 1 && job.id === leadActiveId;
                    const spanFull = !isLeadSeat && nonLeadCount % 2 === 1 && job.id === lastId;
                    return (
                      <DashboardJobCard
                        key={job.id}
                        job={job}
                        index={idx}
                        isLeadSeat={isLeadSeat}
                        spanFull={spanFull}
                        highlighted={hoveredJobId === job.id}
                        onHighlight={setHoveredJobId}
                        onEdit={onEdit}
                        onDuplicate={onDuplicate}
                        onDelete={onDelete}
                        onToggleActive={onToggleActive}
                        togglingId={togglingId}
                      />
                    );
                  });
                })()}
              </div>
            ) : null}
          </div>

          <nav
            id="quick-links"
            aria-label="Quick Actions"
            className="mt-12 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t border-[#ead8e0] pt-7"
          >
            {DOCK_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-[#6d4359] transition-colors hover:text-[#3d0a26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26]"
                >
                  <Icon className="size-4 text-[#8c2458]" aria-hidden="true" />
                  <span>{item.label}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              );
            })}
          </nav>
        </div>
      </section>
    </div>
  );
}

function StatusFilterPill({
  count,
  label,
  statusKey,
  pressed,
  onClick,
}: {
  count: number;
  label: string;
  statusKey: StatusFilter;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      data-status={statusKey}
      onClick={onClick}
      className={`inline-flex min-h-10 touch-manipulation items-center rounded-full px-4 text-xs font-semibold select-none transition-colors active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26] ${
        pressed
          ? "bg-[#3d0a26] text-[#dcf25a]"
          : "bg-[#f6dbe4]/70 text-[#3d0a26] hover:bg-[#f6dbe4]"
      }`}
    >
      <span>{label}</span>
      <span
        className={`ms-1.5 tabular-nums ${
          pressed ? "text-[#fffafb]" : "text-[#6d4359]"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

export default YasminDashboard;
