"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import {
  ENCOURAGEMENT_MOODS,
  getDailyFeaturedAffirmation,
  pickAffirmation,
  pickNextAffirmation,
  type EncouragementMood,
} from "@/lib/yasmin/greeting";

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
  const [mood, setMood] = useState<EncouragementMood>("keep-going");
  const [affirmation, setAffirmation] = useState<string>(
    () =>
      initialAffirmation ?? getDailyFeaturedAffirmation(new Date(), "keep-going"),
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const swapNote = (nextNote: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsRefreshing(true);
    timerRef.current = setTimeout(() => {
      setAffirmation(nextNote);
      setIsRefreshing(false);
    }, 150);
  };

  const handleMoodChange = (nextMood: EncouragementMood) => {
    if (nextMood === mood && !isRefreshing) return;
    setMood(nextMood);
    swapNote(pickAffirmation(Math.random, nextMood));
  };

  const handleRefresh = () => {
    swapNote(pickNextAffirmation(affirmation, mood));
  };

  const isDark = variant === "dark";
  const containerClass = isDark
    ? "ys-keepsake-card"
    : "rounded-3xl border border-[#edd8df] bg-white text-[#3d0a26]";

  const eyebrowClass = isDark ? "text-[#ffb48a]" : "text-[#8c2458]";
  const quoteClass = isDark ? "text-[#fff8f3]" : "text-[#3d0a26]";
  const whisperClass = isDark ? "text-[#f6dbe4]/85" : "text-[#6c4356]";
  const buttonClass = isDark
    ? "border border-[#fff8f3]/20 text-[#dcf25a] hover:bg-[#4d1031] focus-visible:outline-[#dcf25a]"
    : "border border-[#cfb5c2] text-[#8c2458] hover:bg-[#fcece3] focus-visible:outline-[#3d0a26]";

  return (
    <div
      className={`p-5 sm:p-6 ${containerClass} ${className}`}
      data-testid="yasmin-oracle-note"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          className={`inline-flex items-center gap-2 text-xs font-semibold tracking-[0.02em] ${eyebrowClass}`}
        >
          <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
          <span>A note to keep you going</span>
        </p>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Encouragement mood"
        >
          {ENCOURAGEMENT_MOODS.map((item) => {
            const active = mood === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                title={item.description}
                onClick={() => handleMoodChange(item.id)}
                className={`inline-flex min-h-8 touch-manipulation items-center rounded-full px-3 text-xs font-semibold select-none transition-colors active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  isDark
                    ? active
                      ? "bg-[#ffb48a] text-[#3d0a26] focus-visible:outline-[#ffb48a]"
                      : "bg-[#fff8f3]/10 text-[#f6dbe4] hover:bg-[#fff8f3]/18 focus-visible:outline-[#dcf25a]"
                    : active
                      ? "bg-[#3d0a26] text-[#fff8f3] focus-visible:outline-[#3d0a26]"
                      : "bg-[#fcece3] text-[#583045] hover:bg-[#f7dce4] focus-visible:outline-[#3d0a26]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <blockquote
        className={`ys-serif ys-note-quote mt-5 text-[1.25rem] leading-[1.48] italic sm:text-[1.42rem] ${quoteClass}`}
        data-refreshing={isRefreshing ? "true" : "false"}
        dir="auto"
      >
        {affirmation}
      </blockquote>

      <div
        className={`mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${
          isDark ? "border-[#fff8f3]/12" : "border-[#edd8df]"
        }`}
      >
        <p className={`text-xs font-medium ${whisperClass}`}>
          Take what you need today.
        </p>

        <button
          type="button"
          onClick={handleRefresh}
          className={`inline-flex min-h-9 shrink-0 touch-manipulation items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold select-none transition-colors active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 ${buttonClass}`}
          aria-label="Refresh daily spark"
        >
          <RefreshCw
            className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Next note</span>
        </button>
      </div>
    </div>
  );
}

export default YasminOracleNote;
