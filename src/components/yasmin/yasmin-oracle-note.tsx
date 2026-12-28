"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { pickAffirmation } from "@/lib/yasmin/greeting";

export interface YasminOracleNoteProps {
  className?: string;
  initialAffirmation?: string;
  variant?: "dark" | "light";
}

export function YasminOracleNote({
  className = "",
  initialAffirmation,
  variant = "dark",
}: YasminOracleNoteProps) {
  const [affirmation, setAffirmation] = useState<string>(
    () => initialAffirmation ?? pickAffirmation(),
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      let next = pickAffirmation();
      if (next === affirmation) {
        next = pickAffirmation();
      }
      setAffirmation(next);
      setIsRefreshing(false);
    }, 150);
  };

  const containerClass =
    variant === "dark"
      ? "ys-note"
      : "rounded-2xl border border-[#ead8e0] bg-white text-[#3d0a26]";

  const textClass = variant === "dark" ? "text-[#fffafb]" : "text-[#3d0a26]";
  const buttonClass =
    variant === "dark"
      ? "text-[#dcf25a] hover:bg-[#3d0a26] focus-visible:outline-[#dcf25a]"
      : "text-[#8c2458] hover:bg-[#f6dbe4] focus-visible:outline-[#3d0a26]";

  return (
    <div
      className={`mt-6 flex items-start justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 ${containerClass} ${className}`}
      data-testid="yasmin-oracle-note"
    >
      <p
        className={`min-w-0 flex-1 text-sm leading-relaxed transition-opacity duration-150 ${textClass} ${
          isRefreshing ? "opacity-35" : "opacity-100"
        }`}
        dir="auto"
      >
        {affirmation}
      </p>

      <button
        type="button"
        onClick={handleRefresh}
        className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 ${buttonClass}`}
        aria-label="Refresh daily spark"
      >
        <RefreshCw
          className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
          aria-hidden="true"
        />
        <span>Next note</span>
      </button>
    </div>
  );
}

export default YasminOracleNote;
