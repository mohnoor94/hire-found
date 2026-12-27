"use client";

import type { ReactNode } from "react";
import { useBookingModal } from "@/components/site/cal-dialog";

export function BookButton({
  id,
  className = "btn",
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  const { open } = useBookingModal();
  return (
    <button
      type="button"
      id={id}
      className={className}
      onClick={(event) => open(event.currentTarget)}
    >
      {children}
    </button>
  );
}
