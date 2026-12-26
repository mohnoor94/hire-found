"use client";

import { useState } from "react";
import { PlayIcon } from "lucide-react";
import { embed, poster, type Video } from "@/components/site/links";

/** A picture that turns into its video. The player loads only when asked. */
export function Clip({
  video,
  image,
  alt = "",
  id,
  className = "",
  label,
}: {
  video: Video;
  /** Our own photograph. Without one, YouTube's preview picture is used. */
  image?: string;
  alt?: string;
  id?: string;
  className?: string;
  /** Printed on the picture. Clips without it are titled by their caption. */
  label?: React.ReactNode;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className={`s-clip ${className}`} data-playing={playing || undefined}>
      {playing ? (
        <iframe
          src={embed(video)}
          title={video.title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          // The button that had focus is gone, so hand focus to the player.
          ref={(frame) => frame?.focus({ preventScroll: true })}
        />
      ) : (
        <>
          <img
            src={image ?? poster(video)}
            alt={alt}
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
          <button
            type="button"
            id={id}
            className="s-play"
            aria-label={label ? undefined : `Play: ${video.title}`}
            onClick={() => setPlaying(true)}
          >
            <span className="s-play-disc" aria-hidden="true">
              <PlayIcon />
            </span>
            {label ? <span>{label}</span> : null}
          </button>
        </>
      )}
    </div>
  );
}
