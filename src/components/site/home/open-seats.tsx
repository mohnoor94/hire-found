"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { withBasePath } from "@/lib/base-path";
import { fetchJobs } from "@/lib/jobs";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

/**
 * One line that sends job seekers to the open roles page. It gives the number
 * of open roles once it knows it, and says nothing about an empty list.
 */
export function OpenSeats() {
  const ref = useScrollReveal<HTMLElement>();
  const [open, setOpen] = useState(0);

  useEffect(() => {
    let gone = false;
    fetchJobs()
      .then((jobs) => {
        if (!gone) setOpen(jobs.length);
      })
      .catch(() => {
        // The link still works without the number.
      });
    return () => {
      gone = true;
    };
  }, []);

  return (
    <section
      id="vacancies"
      ref={ref}
      data-tone="light"
      data-chapter="hiring"
      className="solid open-seats"
    >
      <Link href="/jobs/" className="open-seats-line reveal-on-scroll">
        <img
          src={withBasePath("/assets/yasmin/chair.webp")}
          alt=""
          width={732}
          height={495}
          loading="lazy"
          decoding="async"
        />
        <h2 className="big">
          {open === 0
            ? "Looking for a job?"
            : `${open} ${open === 1 ? "seat" : "seats"} open right now.`}
        </h2>
        <span className="link">See open roles</span>
      </Link>
    </section>
  );
}
