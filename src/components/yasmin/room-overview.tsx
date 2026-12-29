"use client";

import type { Job } from "@/lib/jobs/types";
import { resolveApplyChannels } from "@/lib/jobs/display";
import { Plus } from "lucide-react";

type RoomOverviewProps = {
  jobs: Job[];
  loading: boolean;
  onNewJob: () => void;
  onEdit?: (job: Job) => void;
  onSelectStatus?: (status: "active" | "inactive") => void;
};

function formatAreaList(locations: string[]): string {
  const short = locations.map((loc) => loc.split(",")[0]?.trim() || loc);
  if (short.length === 0) return "";
  if (short.length === 1) return short[0]!;
  if (short.length === 2) return `${short[0]} and ${short[1]}`;
  return `${short.slice(0, -1).join(", ")} and ${short[short.length - 1]}`;
}

export function RoomOverview({
  jobs,
  loading,
  onNewJob,
  onSelectStatus,
}: RoomOverviewProps) {
  const activeJobs = jobs.filter((job) => job.isActive !== false);
  const draftCount = jobs.length - activeJobs.length;
  const uniqueAreas = [
    ...new Set(activeJobs.map((job) => job.location?.trim()).filter(Boolean)),
  ] as string[];
  const bookingCount = activeJobs.filter(
    (job) => resolveApplyChannels(job).hasBooking,
  ).length;

  const isLoadingEmpty = loading && jobs.length === 0;

  const inRoomCaption = isLoadingEmpty
    ? "Checking /jobs"
    : activeJobs.length === 0
      ? "Every seat is taken."
      : "Live on /jobs";

  const citiesCaption = isLoadingEmpty
    ? "Gathering locations"
    : uniqueAreas.length === 0
      ? "Live board is quiet"
      : uniqueAreas.length === 1
        ? `${uniqueAreas[0]}, chair filters stay cleanly hidden`
        : formatAreaList(uniqueAreas.slice(0, 3));

  return (
    <section aria-label="Room summary">
      <div className="ys-strip">
        <div className="ys-strip-cell">
          {onSelectStatus && activeJobs.length > 0 ? (
            <button
              type="button"
              onClick={() => onSelectStatus("active")}
              aria-label="Filter by seats in the room"
              className="-m-2 block w-[calc(100%+1rem)] touch-manipulation rounded-xl p-2 text-left transition-colors hover:bg-[#fcece3]/55 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26]"
            >
              <p className="text-xs font-medium text-[#6c4356]">In the room</p>
              <p className="mt-1 text-[1.85rem] leading-none font-semibold tracking-[-0.03em] text-[#3d0a26] tabular-nums">
                {isLoadingEmpty ? "-" : activeJobs.length}
              </p>
              <p className="mt-1.5 text-xs text-[#6c4356]">{inRoomCaption}</p>
            </button>
          ) : (
            <>
              <p className="text-xs font-medium text-[#6c4356]">In the room</p>
              <p className="mt-1 text-[1.85rem] leading-none font-semibold tracking-[-0.03em] text-[#3d0a26] tabular-nums">
                {isLoadingEmpty ? "-" : activeJobs.length}
              </p>
              <p className="mt-1.5 text-xs text-[#6c4356]">{inRoomCaption}</p>
            </>
          )}
        </div>

        <div className="ys-strip-cell">
          {onSelectStatus && draftCount > 0 ? (
            <button
              type="button"
              onClick={() => onSelectStatus("inactive")}
              aria-label="Filter by backstage drafts"
              className="-m-2 block w-[calc(100%+1rem)] touch-manipulation rounded-xl p-2 text-left transition-colors hover:bg-[#fcece3]/55 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3d0a26]"
            >
              <p className="text-xs font-medium text-[#6c4356]">Backstage</p>
              <p className="mt-1 text-[1.45rem] leading-none font-normal tracking-[-0.02em] text-[#3d0a26] tabular-nums">
                {isLoadingEmpty ? "-" : draftCount}
              </p>
              <p className="mt-1.5 text-xs text-[#6c4356]">Hidden drafts</p>
            </button>
          ) : (
            <>
              <p className="text-xs font-medium text-[#6c4356]">Backstage</p>
              <p className="mt-1 text-[1.45rem] leading-none font-normal tracking-[-0.02em] text-[#3d0a26] tabular-nums">
                {isLoadingEmpty ? "-" : draftCount}
              </p>
              <p className="mt-1.5 text-xs text-[#6c4356]">Hidden drafts</p>
            </>
          )}
        </div>

        <div className="ys-strip-cell">
          <p className="text-xs font-medium text-[#6d4359]">Cities</p>
          <p className="mt-1 text-[1.45rem] leading-none font-normal tracking-[-0.02em] text-[#3d0a26] tabular-nums">
            {isLoadingEmpty ? "-" : uniqueAreas.length}
          </p>
          <p className="mt-1.5 truncate text-xs text-[#6d4359]" title={citiesCaption}>
            {citiesCaption}
          </p>
        </div>

        <div className="ys-strip-cell">
          <p className="text-xs font-medium text-[#6d4359]">Intro calls</p>
          <p className="mt-1 text-[1.45rem] leading-none font-normal tracking-[-0.02em] text-[#3d0a26] tabular-nums">
            {isLoadingEmpty ? "-" : bookingCount}
          </p>
          <p className="mt-1.5 text-xs text-[#6d4359]">With Cal.com open</p>
        </div>
      </div>

      {!isLoadingEmpty && activeJobs.length === 0 ? (
        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#edd8df] bg-[#fcece3]/75 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#3d0a26]">
              Every seat is taken.
            </p>
            <p className="mt-1 text-sm text-[#583045]">
              Live board is quiet right now
              {draftCount > 0
                ? `, with ${draftCount} ${draftCount === 1 ? "draft" : "drafts"} waiting backstage for whenever you are ready.`
                : ". Pull out a fresh chair whenever the next role feels right."}
            </p>
          </div>
          <button
            type="button"
            onClick={onNewJob}
            className="ys-btn ys-btn-on-light shrink-0 self-start sm:self-center"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Put out a new chair</span>
          </button>
        </div>
      ) : null}
    </section>
  );
}

export default RoomOverview;
