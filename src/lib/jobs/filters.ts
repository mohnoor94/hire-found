/**
 * Dashboard filters - from yasmin/js/dashboard.js filterJobs.
 */
import { resolveApplyChannels } from "./display";
import type { JobStatusFilter } from "./types";

export type ChannelFilter =
  | "all"
  | "booking"
  | "whatsapp"
  | "email-only"
  | "tally";

export type FilterableJob = {
  title?: string | null;
  titleAr?: string | null;
  companyName?: string | null;
  location?: string | null;
  category?: string | null;
  isActive?: boolean;
  allowWhatsApp?: boolean;
  allowEmail?: boolean;
  allowBooking?: boolean;
  tallyFormId?: string | null;
  bookingLink?: string | null;
  [key: string]: unknown;
};

export type JobFilters = {
  searchText?: string;
  category?: string;
  location?: string;
  channel?: ChannelFilter | string;
  status?: JobStatusFilter | string;
};

/** Filter jobs by search, category, location, channel, and status (AND). */
export function filterJobs<T extends FilterableJob>(
  jobs: T[],
  {
    searchText: search = "",
    category = "all",
    location = "all",
    channel = "all",
    status = "all",
  }: JobFilters = {},
): T[] {
  const normalizedSearch = search.trim().toLowerCase();
  const normalizedLocation = location.trim();

  return jobs.filter((job) => {
    if (normalizedSearch) {
      const title = (job.title || "").toLowerCase();
      const titleAr = (job.titleAr || "").toLowerCase();
      const companyName = (job.companyName || "").toLowerCase();
      const jobLocation = (job.location || "").toLowerCase();
      const matchesSearch =
        title.includes(normalizedSearch) ||
        titleAr.includes(normalizedSearch) ||
        companyName.includes(normalizedSearch) ||
        jobLocation.includes(normalizedSearch);
      if (!matchesSearch) return false;
    }

    if (category !== "all") {
      if (job.category !== category) return false;
    }

    if (normalizedLocation && normalizedLocation !== "all") {
      if ((job.location || "").trim() !== normalizedLocation) return false;
    }

    if (channel !== "all") {
      const resolved = resolveApplyChannels({
        tallyFormId: job.tallyFormId ?? undefined,
        allowWhatsApp: job.allowWhatsApp,
        allowEmail: job.allowEmail,
        allowBooking: job.allowBooking,
        bookingLink: job.bookingLink ?? undefined,
      });

      if (channel === "booking" && !resolved.hasBooking) return false;
      if (channel === "whatsapp" && !resolved.hasWhatsApp) return false;
      if (
        channel === "email-only" &&
        !(
          resolved.hasEmail &&
          !resolved.hasWhatsApp &&
          !resolved.hasBooking &&
          !resolved.hasTally
        )
      ) {
        return false;
      }
      if (channel === "tally" && !resolved.hasTally) return false;
    }

    if (status !== "all") {
      const isActive = job.isActive !== false;
      if (status === "active" && !isActive) return false;
      if (status === "inactive" && isActive) return false;
    }

    return true;
  });
}
