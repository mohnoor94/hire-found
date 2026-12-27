"use client";

import Link from "next/link";
import type { Job } from "@/lib/jobs";
import { getRelativeTime, truncateText } from "@/lib/jobs";
import { withBasePath } from "@/lib/base-path";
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
    <Link href={`/jobs/?id=${job.slug}`} className="role">
      <div>
        <h3>{job.title}</h3>
        {job.titleAr?.trim() ? (
          <p dir="rtl" lang="ar" className="text-start">
            {job.titleAr}
          </p>
        ) : null}
      </div>
      <div>
        {job.shortDescription?.trim() ? (
          <p>{truncateText(job.shortDescription, 120)}</p>
        ) : null}
        <p className="role-meta">
          {[formatCategoryLabel(job.category), ...meta].join(" · ")}
        </p>
      </div>
      <img
        className="role-seat"
        src={withBasePath("/assets/yasmin/chair.webp")}
        alt=""
        width={732}
        height={495}
        loading="lazy"
        decoding="async"
      />
    </Link>
  );
}
