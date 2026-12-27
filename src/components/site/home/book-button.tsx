"use client";

import type { ReactNode } from "react";
import { useBookingModal } from "@/components/site/cal-dialog";

export function BookButton({
  id,
  className = "btn",
  note,
  children,
}: {
  id: string;
  className?: string;
  /** What the call is about, passed on to the booking form. */
  note?: string;
  children: ReactNode;
}) {
  const { open } = useBookingModal();
  return (
    <button
      type="button"
      id={id}
      className={className}
      onClick={(event) => open(event.currentTarget, note)}
    >
      {children}
    </button>
  );
}
