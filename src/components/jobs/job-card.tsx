"use client";

import Link from "next/link";
import type { Job } from "@/lib/jobs";
import { getRelativeTime, truncateText } from "@/lib/jobs";
import { formatCategoryLabel, formatEmploymentType } from "@/lib/yasmin/labels";

type JobCardProps = {
  job: Job;
};

export function JobCard({ job }: JobCardProps) {
  const meta = [
    job.companyName?.trim() || null,
    job.location?.trim() || null,
    formatEmploymentType(
      typeof job.employmentType === "string" ? job.employmentType : undefined,
    ) || null,
    getRelativeTime(job.createdAt) || null,
  ].filter(Boolean);

  return (
    <Link
      href={`/jobs/?id=${job.slug}`}
      className="yb-tile"
    >
      <div className="grid gap-x-7 gap-y-4 lg:grid-cols-12 lg:items-baseline">
        <div className="lg:col-span-7">
          <h3 className="yb-title">
            {job.title}
          </h3>
          {job.titleAr?.trim() ? (
            <p className="mt-2 text-start text-xl" dir="rtl" lang="ar">
              <span className="block text-end">{job.titleAr}</span>
            </p>
          ) : null}
        </div>
        <div className="grid gap-3 lg:col-span-5">
          {job.shortDescription?.trim() ? (
            <p className="text-lg leading-normal">
              {truncateText(job.shortDescription, 120)}
            </p>
          ) : null}
          <p className="text-base font-medium">
            {[formatCategoryLabel(job.category), ...meta].join(", ")}
          </p>
        </div>
      </div>
    </Link>
  );
}
