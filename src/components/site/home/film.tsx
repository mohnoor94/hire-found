"use client";

import type { Video } from "@/components/site/links";
import { cn } from "@/lib/utils";

/** A YouTube still that becomes the player when pressed. Only one plays at a time. */
export function Film({
  video,
  label,
  className,
  playing,
  onPlay,
}: {
  video: Video;
  label?: string;
  className?: string;
  playing: boolean;
  onPlay: () => void;
}) {
  if (playing) {
    return (
      <div className={cn("film", className)}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      className={cn("film", className)}
      aria-label={`Play: ${video.title}`}
      onClick={onPlay}
    >
      <img
        src={`https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`}
        alt=""
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
      />
      <span className="film-play">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5.2v13.6L19 12z" fill="currentColor" />
        </svg>
        {label ?? "Play"}
      </span>
    </button>
  );
}
